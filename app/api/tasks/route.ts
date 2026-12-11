import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import Task from "@/models/Task";
import "@/models/Skill"; // registers the Skill model so populate() works

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = (session.user as { id?: string }).id;

  await connectDB();
  const tasks = await Task.find({ user: userId })
    .populate("skill", "name")
    .sort({ createdAt: -1 });
  return NextResponse.json(tasks);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = (session.user as { id?: string }).id;

  const { title, skill, xpReward, dueDate } = await request.json();
  if (!title || !title.trim()) {
    return NextResponse.json({ error: "Task title is required" }, { status: 400 });
  }

  await connectDB();
  const task = await Task.create({
    user: userId,
    title: title.trim(),
    skill: skill || undefined,
    xpReward: Number(xpReward) || 10,
    dueDate: dueDate || undefined,
  });
  const populated = await task.populate("skill", "name");
  return NextResponse.json(populated, { status: 201 });
}