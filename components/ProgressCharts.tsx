"use client";

import { useEffect, useState } from "react";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, Legend,
} from "recharts";

type Stats = {
  summary: { skills: number; avgLevel: number; tasksDone: number; tasksTotal: number; evidence: number };
  skillLevels: { name: string; level: number }[];
  daily: { day: string; tasks: number; totalXp: number }[];
  evidenceByType: { name: string; value: number }[];
};

const PIE_COLORS = ["#2563eb", "#16a34a", "#f59e0b"];

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white border rounded-lg p-4 shadow-sm">
      <h3 className="font-semibold mb-3 text-sm">{title}</h3>
      <div className="h-56">{children}</div>
    </div>
  );
}

export default function ProgressCharts() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    fetch("/api/stats")
      .then((r) => (r.ok ? r.json() : null))
      .then(setStats);
  }, []);

  if (!stats) return <p className="text-gray-500">Loading progress...</p>;

  const s = stats.summary;
  const hasEvidence = stats.evidenceByType.some((e) => e.value > 0);

  return (
    <section className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
        {[
          { label: "Skills", value: s.skills },
          { label: "Average level", value: `${s.avgLevel}%` },
          { label: "Tasks done", value: `${s.tasksDone}/${s.tasksTotal}` },
          { label: "Evidence", value: s.evidence },
        ].map((c) => (
          <div key={c.label} className="bg-white border rounded-lg p-3 shadow-sm">
            <p className="text-2xl font-bold">{c.value}</p>
            <p className="text-xs text-gray-500">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <Card title="Skill levels">
          {stats.skillLevels.length === 0 ? (
            <p className="text-gray-500 text-sm">Add a skill to see this chart.</p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.skillLevels}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="level" fill="#2563eb" name="Level %" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card title="Tasks completed (last 7 days)">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.daily}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="tasks" fill="#16a34a" name="Tasks" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="XP growth (last 7 days)">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={stats.daily}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="totalXp" stroke="#f59e0b" strokeWidth={2} name="Total XP" />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Evidence by type">
          {!hasEvidence ? (
            <p className="text-gray-500 text-sm">Add evidence to see this chart.</p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={stats.evidenceByType} dataKey="value" nameKey="name" outerRadius={70} label>
                  {stats.evidenceByType.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>
    </section>
  );
}