import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import Task from "@/models/Task";
import User from "@/models/User";
import "@/models/Skill";

type Ctx = { params: Promise<{ id: string }> };
const STATUSES = ["todo", "in-progress", "done"];

export async function PUT(request: Request, { params }: Ctx) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = (session.user as { id?: string }).id;
  const { id } = await params;
  const body = await request.json();

  await connectDB();
  const task = await Task.findOne({ _id: id, user: userId });
  if (!task) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }
  const user = await User.findById(userId);
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  if (body.title !== undefined && String(body.title).trim()) {
    task.title = String(body.title).trim();
  }

  if (body.status && STATUSES.includes(body.status)) {
    const previous = task.status;
    task.status = body.status;

    // Moved INTO done: award XP and update streak
    if (previous !== "done" && task.status === "done") {
      task.completedAt = new Date();
      user.xp = (user.xp || 0) + task.xpReward;

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (!user.lastActiveDate) {
        user.streak = 1;
      } else {
        const last = new Date(user.lastActiveDate);
        last.setHours(0, 0, 0, 0);
        const diffDays = Math.round((today.getTime() - last.getTime()) / 86400000);
        if (diffDays === 1) user.streak = (user.streak || 0) + 1;
        else if (diffDays > 1 || !user.streak) user.streak = 1;
        // diffDays === 0: same day, streak unchanged
      }
      user.lastActiveDate = new Date();
    }

    // Moved OUT of done: take the XP back, so it can't be farmed
    if (previous === "done" && task.status !== "done") {
      task.completedAt = undefined;
      user.xp = Math.max(0, (user.xp || 0) - task.xpReward);
    }
  }

  await task.save();
  await user.save();
  await task.populate("skill", "name");

  return NextResponse.json({ task, xp: user.xp, streak: user.streak });
}

export async function DELETE(_request: Request, { params }: Ctx) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = (session.user as { id?: string }).id;
  const { id } = await params;

  await connectDB();
  const task = await Task.findOneAndDelete({ _id: id, user: userId });
  if (!task) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }
  return NextResponse.json({ message: "Task deleted" });
}