import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Skill from "@/models/Skill";
import Task from "@/models/Task";
import Evidence from "@/models/Evidence";

export async function DELETE(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = (session.user as { id?: string }).id;

  const { password } = await request.json();
  if (!password) {
    return NextResponse.json(
      { error: "Password is required to delete your account" },
      { status: 400 }
    );
  }

  await connectDB();
  const user = await User.findById(userId);
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  // Re-check the password before doing anything destructive
  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return NextResponse.json({ error: "Incorrect password" }, { status: 403 });
  }

  // Delete all of the user's data, then the user
  await Promise.all([
    Task.deleteMany({ user: userId }),
    Evidence.deleteMany({ user: userId }),
    Skill.deleteMany({ user: userId }),
  ]);
  await User.findByIdAndDelete(userId);

  return NextResponse.json({ message: "Account deleted" });
}