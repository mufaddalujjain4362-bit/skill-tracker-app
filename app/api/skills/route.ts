import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import Skill from "@/models/Skill";

const LABELS = ["Beginner", "Intermediate", "Advanced"];

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = (session.user as { id?: string }).id;

  await connectDB();
  const skills = await Skill.find({ user: userId }).sort({ createdAt: -1 });
  return NextResponse.json(skills);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = (session.user as { id?: string }).id;

  const { name, levelLabel, level } = await request.json();
  if (!name || !name.trim()) {
    return NextResponse.json({ error: "Skill name is required" }, { status: 400 });
  }

  await connectDB();

  const duplicate = await Skill.exists({
    user: userId,
    name: { $regex: `^${name.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
  });
  if (duplicate) {
    return NextResponse.json({ error: "You already track this skill" }, { status: 409 });
  }

  const skill = await Skill.create({
    user: userId,
    name: name.trim(),
    levelLabel: LABELS.includes(levelLabel) ? levelLabel : "Beginner",
    level: Math.min(100, Math.max(0, Number(level) || 0)),
  });
  return NextResponse.json(skill, { status: 201 });
}