import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import Skill from "@/models/Skill";
import Task from "@/models/Task";
import Evidence from "@/models/Evidence";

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
  const [skills, tasks, evidence] = await Promise.all([
    Skill.find({ user: userId }).lean(),
    Task.find({ user: userId }).lean(),
    Evidence.find({ user: userId }).lean(),
  ]);

  const doneTasks = tasks.filter((t) => t.status === "done" && t.completedAt);

  // Last 7 days: tasks completed, XP earned, running XP total
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const windowStart = new Date(today);
  windowStart.setDate(today.getDate() - 6);

  let runningXp = doneTasks
    .filter((t) => new Date(t.completedAt as Date) < windowStart)
    .reduce((sum, t) => sum + (t.xpReward || 0), 0);

  const daily = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = dayKey(d);
    const doneThatDay = doneTasks.filter(
      (t) => dayKey(new Date(t.completedAt as Date)) === key
    );
    const xpThatDay = doneThatDay.reduce((s, t) => s + (t.xpReward || 0), 0);
    runningXp += xpThatDay;
    daily.push({
      day: d.toLocaleDateString("en-IN", { weekday: "short" }),
      tasks: doneThatDay.length,
      totalXp: runningXp,
    });
  }

  const evidenceByType = ["certificate", "project", "course"].map((type) => ({
    name: type,
    value: evidence.filter((e) => e.type === type).length,
  }));

  const avgLevel = skills.length
    ? Math.round(skills.reduce((s, k) => s + k.level, 0) / skills.length)
    : 0;

  return NextResponse.json({
    summary: {
      skills: skills.length,
      avgLevel,
      tasksDone: tasks.filter((t) => t.status === "done").length,
      tasksTotal: tasks.length,
      evidence: evidence.length,
    },
    skillLevels: skills.map((k) => ({ name: k.name, level: k.level })),
    daily,
    evidenceByType,
  });
}