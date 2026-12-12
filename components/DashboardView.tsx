"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BarChart, Bar, Cell, LabelList, XAxis, Tooltip, ResponsiveContainer } from "recharts";

type Stats = {
  summary: {
    streak: number; xp: number; rank: number; totalUsers: number;
    skills: number; evidence: number; tasksDone: number; tasksOpen: number;
  };
  skills: { _id: string; name: string; level: number; levelLabel: string }[];
  weekly: { day: string; xp: number }[];
  activity: { message: string; createdAt: string }[];
};
type LbRow = { rank: number; id: string; name: string; xp: number; streak: number; isMe: boolean };

const BARS = ["bg-blue-600", "bg-emerald-600", "bg-amber-600", "bg-slate-700", "bg-cyan-600", "bg-violet-600"];
function barFor(name: string) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return BARS[h % BARS.length];
}

function fmtTime(iso: string) {
  const d = new Date(iso);
  const time = d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
  const sameDay = d.toDateString() === new Date().toDateString();
  return sameDay ? `Today, ${time}` : `${d.toLocaleDateString("en-IN", { month: "short", day: "numeric" })}, ${time}`;
}

function StatCard({ dot, label, value, note }: { dot: string; label: string; value: string; note: string }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
      <p className="flex items-center gap-2 text-sm font-medium text-slate-600">
        <span className={`w-2.5 h-2.5 rounded-full ${dot}`} />
        {label}
      </p>
      <p className="text-3xl font-bold mt-3">{value}</p>
      <p className="text-xs text-slate-500 mt-1">{note}</p>
    </div>
  );
}

export default function DashboardView() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [board, setBoard] = useState<LbRow[]>([]);

  useEffect(() => {
    fetch("/api/stats").then((r) => (r.ok ? r.json() : null)).then(setStats);
    fetch("/api/leaderboard").then((r) => (r.ok ? r.json() : null)).then((d) => d && setBoard(d.rows.slice(0, 5)));
  }, []);

  if (!stats) return <p className="text-slate-500">Loading dashboard...</p>;

  const s = stats.summary;
  const weekTotal = stats.weekly.reduce((sum, d) => sum + d.xp, 0);
  const weekMax = Math.max(...stats.weekly.map((d) => d.xp));

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard dot="bg-amber-500" label="Current Streak" value={`${s.streak} days`} note="Active daily learning consistency" />
        <StatCard dot="bg-blue-600" label="Total XP" value={s.xp.toLocaleString("en-IN")} note={`Rank #${s.rank} of ${s.totalUsers} on cohort leaderboard`} />
        <StatCard dot="bg-emerald-600" label="Skills Tracked" value={String(s.skills)} note={`${s.evidence} evidence items attached`} />
        <StatCard dot="bg-slate-700" label="Tasks Completed" value={String(s.tasksDone)} note={`${s.tasksOpen} tasks currently open`} />
      </div>

      <div className="grid lg:grid-cols-[1.1fr_1fr] gap-6 items-start">
        {/* Left column */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-8">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">Skill Progress Breakdown</h2>
              <span className="text-xs text-slate-500">Auto-updated from tasks</span>
            </div>
            {stats.skills.length === 0 && <p className="text-sm text-slate-400">No skills yet. Add one in Skills & Evidence.</p>}
            <div className="space-y-4">
              {stats.skills.map((k) => (
                <div key={k._id}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span>
                      <span className="font-semibold">{k.name}</span>{" "}
                      <span className="text-slate-500">({k.levelLabel})</span>
                    </span>
                    <span className="font-semibold">{k.level}%</span>
                  </div>
                  <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div className={`h-2 rounded-full ${barFor(k.name)}`} style={{ width: `${k.level}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-200 pt-6">
            <h2 className="text-lg font-bold mb-4">Recent Activity Log</h2>
            {stats.activity.length === 0 && (
              <p className="text-sm text-slate-400">Nothing yet. Complete a task on the Task Board.</p>
            )}
            <ul className="space-y-2">
              {stats.activity.map((a, i) => (
                <li key={i} className="flex justify-between gap-4 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-sm">
                  <span>{a.message}</span>
                  <span className="text-slate-400 whitespace-nowrap">{fmtTime(a.createdAt)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-bold">Weekly XP Earned</h2>
              <span className="text-xs text-slate-500">Total: {weekTotal.toLocaleString("en-IN")} XP</span>
            </div>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.weekly} margin={{ top: 20, right: 0, left: 0, bottom: 0 }}>
                  <XAxis dataKey="day" axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: "transparent" }} />
                  <Bar dataKey="xp" name="XP" radius={[6, 6, 0, 0]}>
                    {stats.weekly.map((d, i) => (
                      <Cell key={i} fill={weekMax > 0 && d.xp === weekMax ? "#d97706" : "#2563eb"} />
                    ))}
                    <LabelList dataKey="xp" position="top" fontSize={12} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">Cohort Leaderboard</h2>
              <Link href="/leaderboard" className="text-sm text-blue-700 font-medium">View all →</Link>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-slate-500 border-b border-slate-200">
                  <th className="py-2 font-semibold">Rank</th>
                  <th className="py-2 font-semibold">Learner</th>
                  <th className="py-2 font-semibold">Streak</th>
                  <th className="py-2 font-semibold text-right">XP</th>
                </tr>
              </thead>
              <tbody>
                {board.map((r) => (
                  <tr key={r.id} className={`border-b border-slate-100 ${r.isMe ? "bg-blue-50 font-semibold" : ""}`}>
                    <td className="py-2.5">#{r.rank}</td>
                    <td className="py-2.5">{r.name}{r.isMe ? " (You)" : ""}</td>
                    <td className="py-2.5">{r.streak}d</td>
                    <td className="py-2.5 text-right">{r.xp.toLocaleString("en-IN")} XP</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}