"use client";

import { useEffect, useState } from "react";

type Row = {
  rank: number; id: string; name: string; xp: number; streak: number;
  tasksDone: number; primarySkill: string; isMe: boolean;
};

export default function LeaderboardTable() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [me, setMe] = useState<Row | null>(null);

  useEffect(() => {
    fetch("/api/leaderboard")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          setRows(d.rows);
          setMe(d.me);
        }
      });
  }, []);

  if (!rows) return <p className="text-slate-500">Loading leaderboard...</p>;

  const all = me ? [...rows, me] : rows;

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-x-auto">
      <table className="w-full text-sm min-w-[640px]">
        <thead>
          <tr className="text-left text-xs uppercase tracking-wide text-slate-500 border-b border-slate-200">
            <th className="px-5 py-3 font-semibold">Rank</th>
            <th className="px-5 py-3 font-semibold">Learner</th>
            <th className="px-5 py-3 font-semibold">Primary Skill</th>
            <th className="px-5 py-3 font-semibold">Streak</th>
            <th className="px-5 py-3 font-semibold">Tasks Done</th>
            <th className="px-5 py-3 font-semibold text-right">Total XP</th>
          </tr>
        </thead>
        <tbody>
          {all.map((r) => (
            <tr key={r.id} className={`border-b border-slate-100 ${r.isMe ? "bg-blue-50 font-semibold" : ""}`}>
              <td className="px-5 py-3.5">#{r.rank}</td>
              <td className="px-5 py-3.5">{r.name}{r.isMe ? " (You)" : ""}</td>
              <td className="px-5 py-3.5">
                <span className="bg-slate-100 border border-slate-200 rounded-md px-2 py-1 text-xs font-medium">
                  {r.primarySkill}
                </span>
              </td>
              <td className="px-5 py-3.5">{r.streak} days</td>
              <td className="px-5 py-3.5">{r.tasksDone}</td>
              <td className="px-5 py-3.5 text-right">{r.xp.toLocaleString("en-IN")} XP</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}