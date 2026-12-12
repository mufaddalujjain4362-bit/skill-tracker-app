import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import Skill from "@/models/Skill";
import Task from "@/models/Task";
import Evidence from "@/models/Evidence";

type Ctx = { params: Promise<{ id: string }> };
const LABELS = ["Beginner", "Intermediate", "Advanced"];

export async function PUT(request: Request, { params }: Ctx) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = (session.user as { id?: string }).id;
  const { id } = await params;
  const body = await request.json();

  const update: Record<string, unknown> = {};
  if (body.name !== undefined && String(body.name).trim()) update.name = String(body.name).trim();
  if (body.levelLabel !== undefined && LABELS.includes(body.levelLabel)) update.levelLabel = body.levelLabel;
  if (body.level !== undefined) update.level = Math.min(100, Math.max(0, Number(body.level)));

  await connectDB();
  const skill = await Skill.findOneAndUpdate({ _id: id, user: userId }, update, { new: true });
  if (!skill) {
    return NextResponse.json({ error: "Skill not found" }, { status: 404 });
  }
  return NextResponse.json(skill);
}

export async function DELETE(_request: Request, { params }: Ctx) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = (session.user as { id?: string }).id;
  const { id } = await params;

  await connectDB();
  const skill = await Skill.findOneAndDelete({ _id: id, user: userId });
  if (!skill) {
    return NextResponse.json({ error: "Skill not found" }, { status: 404 });
  }

  await Promise.all([
    Task.deleteMany({ skill: id, user: userId }),
    Evidence.deleteMany({ skill: id, user: userId }),
  ]);
  return NextResponse.json({ message: "Skill deleted" });
}