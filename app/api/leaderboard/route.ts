import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Skill from "@/models/Skill";
import Task from "@/models/Task";

type Row = {
  rank: number;
  id: string;
  name: string;
  xp: number;
  streak: number;
  tasksDone: number;
  primarySkill: string;
  isMe: boolean;
};

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = (session.user as { id?: string }).id;

  await connectDB();
  const users = await User.find()
    .sort({ xp: -1, streak: -1, createdAt: 1 })
    .limit(20)
    .select("name xp streak")
    .lean();

  const ids = users.map((u) => u._id);
  const [doneAgg, skills] = await Promise.all([
    Task.aggregate([
      { $match: { user: { $in: ids }, status: "done" } },
      { $group: { _id: "$user", count: { $sum: 1 } } },
    ]),
    Skill.find({ user: { $in: ids } }).sort({ level: -1 }).select("user name").lean(),
  ]);

  const doneMap = new Map<string, number>(doneAgg.map((d) => [String(d._id), d.count]));
  const primary = new Map<string, string>();
  for (const s of skills) {
    const key = String(s.user);
    if (!primary.has(key)) primary.set(key, s.name); // highest-level skill first
  }

  const rows: Row[] = users.map((u, i) => ({
    rank: i + 1,
    id: String(u._id),
    name: u.name,
    xp: u.xp || 0,
    streak: u.streak || 0,
    tasksDone: doneMap.get(String(u._id)) || 0,
    primarySkill: primary.get(String(u._id)) ?? "—",
    isMe: String(u._id) === userId,
  }));

  // If the current user is outside the top 20, add their own row at the bottom
  let me: Row | null = null;
  if (!rows.some((r) => r.isMe)) {
    const mine = (await User.findById(userId).select("name xp streak").lean()) as
      | { _id: unknown; name: string; xp?: number; streak?: number }
      | null;
    if (mine) {
      const [ahead, done, topSkill] = await Promise.all([
        User.countDocuments({ xp: { $gt: mine.xp || 0 } }),
        Task.countDocuments({ user: userId, status: "done" }),
        Skill.findOne({ user: userId }).sort({ level: -1 }).select("name").lean() as Promise<{ name: string } | null>,
      ]);
      me = {
        rank: ahead + 1,
        id: String(mine._id),
        name: mine.name,
        xp: mine.xp || 0,
        streak: mine.streak || 0,
        tasksDone: done,
        primarySkill: topSkill?.name ?? "—",
        isMe: true,
      };
    }
  }

  return NextResponse.json({ rows, me });
}