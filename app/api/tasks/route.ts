import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import Task from "@/models/Task";
import Skill from "@/models/Skill";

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
  if (!skill || !mongoose.isValidObjectId(skill)) {
    return NextResponse.json({ error: "Please choose a linked skill" }, { status: 400 });
  }

  await connectDB();
  const ownsSkill = await Skill.exists({ _id: skill, user: userId });
  if (!ownsSkill) {
    return NextResponse.json({ error: "Skill not found" }, { status: 404 });
  }

  const task = await Task.create({
    user: userId,
    title: title.trim(),
    skill,
    xpReward: Number(xpReward) || 30,
    dueDate: dueDate || undefined,
  });
  const populated = await task.populate("skill", "name");
  return NextResponse.json(populated, { status: 201 });
}