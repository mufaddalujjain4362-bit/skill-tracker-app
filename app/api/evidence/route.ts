import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import Evidence from "@/models/Evidence";
import Skill from "@/models/Skill";

const TYPES = ["certificate", "project", "course"];

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = (session.user as { id?: string }).id;

  await connectDB();
  const items = await Evidence.find({ user: userId })
    .populate("skill", "name")
    .sort({ date: -1 });
  return NextResponse.json(items);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = (session.user as { id?: string }).id;

  const { skill, type, title, url, issuedBy, date } = await request.json();

  if (!title || !title.trim()) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }
  if (!TYPES.includes(type)) {
    return NextResponse.json({ error: "Invalid evidence type" }, { status: 400 });
  }
  if (!skill || !mongoose.isValidObjectId(skill)) {
    return NextResponse.json({ error: "Please choose a skill" }, { status: 400 });
  }
  if (url) {
    try {
      const parsed = new URL(url);
      if (!["http:", "https:"].includes(parsed.protocol)) throw new Error();
    } catch {
      return NextResponse.json(
        { error: "Link must start with http:// or https://" },
        { status: 400 }
      );
    }
  }

  await connectDB();

  // the skill must belong to this user
  const ownsSkill = await Skill.exists({ _id: skill, user: userId });
  if (!ownsSkill) {
    return NextResponse.json({ error: "Skill not found" }, { status: 404 });
  }

  const item = await Evidence.create({
    user: userId,
    skill,
    type,
    title: title.trim(),
    url: url || undefined,
    issuedBy: issuedBy || undefined,
    date: date || undefined,
  });
  const populated = await item.populate("skill", "name");
  return NextResponse.json(populated, { status: 201 });
}