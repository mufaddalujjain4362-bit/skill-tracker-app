import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Skill from "@/models/Skill";
import Task from "@/models/Task";
import Evidence from "@/models/Evidence";
import Activity from "@/models/Activity";

function dayKey(d: Date) {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = (session.user as { id?: string }).id;

  await connectDB();
  const [me, skills, tasks, evidenceCount, activity, totalUsers] = await Promise.all([
    User.findById(userId).lean() as Promise<{ xp?: number; streak?: number } | null>,
    Skill.find({ user: userId }).sort({ level: -1 }).lean(),
    Task.find({ user: userId }).lean(),
    Evidence.countDocuments({ user: userId }),
    Activity.find({ user: userId }).sort({ createdAt: -1 }).limit(6).lean(),
    User.countDocuments(),
  ]);

  const xp = me?.xp ?? 0;
  const rank = (await User.countDocuments({ xp: { $gt: xp } })) + 1;

  // XP earned per day for the last 7 days
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const weekly = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = dayKey(d);
    const dayXp = tasks
      .filter((t) => t.status === "done" && t.completedAt && dayKey(new Date(t.completedAt)) === key)
      .reduce((sum, t) => sum + (t.xpReward || 0), 0);
    weekly.push({ day: d.toLocaleDateString("en-IN", { weekday: "short" }), xp: dayXp });
  }

  return NextResponse.json({
    userId,
    summary: {
      streak: me?.streak ?? 0,
      xp,
      rank,
      totalUsers,
      skills: skills.length,
      evidence: evidenceCount,
      tasksDone: tasks.filter((t) => t.status === "done").length,
      tasksOpen: tasks.filter((t) => t.status !== "done").length,
    },
    skills: skills.map((s) => ({ _id: String(s._id), name: s.name, level: s.level, levelLabel: s.levelLabel })),
    weekly,
    activity: activity.map((a) => ({ message: a.message, createdAt: a.createdAt })),
  });
}