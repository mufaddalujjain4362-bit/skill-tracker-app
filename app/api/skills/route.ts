import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import Skill from "@/models/Skill";

// GET /api/skills: all skills of the logged-in user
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

// POST /api/skills: create a skill
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = (session.user as { id?: string }).id;

  const { name, category, level, targetLevel } = await request.json();
  if (!name || !name.trim()) {
    return NextResponse.json({ error: "Skill name is required" }, { status: 400 });
  }

  await connectDB();
  const skill = await Skill.create({
    user: userId,
    name: name.trim(),
    category: category || "General",
    level: Number(level) || 0,
    targetLevel: Number(targetLevel) || 100,
  });
  return NextResponse.json(skill, { status: 201 });
}