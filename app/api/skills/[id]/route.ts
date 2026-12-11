import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import Skill from "@/models/Skill";

type Ctx = { params: Promise<{ id: string }> };

// PUT /api/skills/:id: update level, name, category
export async function PUT(request: Request, { params }: Ctx) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = (session.user as { id?: string }).id;
  const { id } = await params;
  const body = await request.json();

  const update: Record<string, unknown> = {};
  if (body.name !== undefined) update.name = String(body.name).trim();
  if (body.category !== undefined) update.category = body.category;
  if (body.level !== undefined) update.level = Math.min(100, Math.max(0, Number(body.level)));
  if (body.targetLevel !== undefined) update.targetLevel = Math.min(100, Math.max(0, Number(body.targetLevel)));

  await connectDB();
  // the filter includes user, so you can only edit your own skills
  const skill = await Skill.findOneAndUpdate({ _id: id, user: userId }, update, { new: true });
  if (!skill) {
    return NextResponse.json({ error: "Skill not found" }, { status: 404 });
  }
  return NextResponse.json(skill);
}

// DELETE /api/skills/:id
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
  return NextResponse.json({ message: "Skill deleted" });
}