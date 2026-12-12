"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

type Summary = { skills: number; evidence: number; tasksDone: number; tasksOpen: number };

const keyFor = (id: string) => `st-checklist-dismissed:${id}`;

export default function GettingStarted() {
  const [s, setS] = useState<Summary | null>(null);
  const [hidden, setHidden] = useState(true); // start hidden to avoid a flash on load
  const [uid, setUid] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/stats");
    if (!res.ok) return;
    const data = await res.json();
    setS(data.summary);
    setUid(data.userId);
    try {
      setHidden(localStorage.getItem(keyFor(data.userId)) === "1");
    } catch {
      setHidden(false);
    }
  }, []);

  useEffect(() => {
    load();
    window.addEventListener("st:changed", load);
    return () => window.removeEventListener("st:changed", load);
  }, [load]);

  if (!s || hidden) return null;

  const steps = [
    {
      done: s.skills > 0,
      title: "Add your first skill",
      text: "Start with something you are learning, like React or Python.",
      href: "/skills",
      cta: "Add skill",
    },
    {
      done: s.tasksDone + s.tasksOpen > 0,
      title: "Create a task linked to a skill",
      text: "Click “+ New Task” above and pick a skill, XP reward and due date.",
    },
    {
      done: s.tasksDone > 0,
      title: "Complete a task",
      text: "Drag it to Done or press Done ✓ to earn XP and raise your skill progress.",
    },
    {
      done: s.evidence > 0,
      title: "Attach proof of your skill",
      text: "Add a certificate, course or project link as evidence.",
      href: "/skills",
      cta: "Attach evidence",
    },
  ];

  const count = steps.filter((x) => x.done).length;
  if (count === steps.length) return null;

  function hide() {
    try {
      localStorage.setItem(keyFor(uid), "1");
    } catch {}
    setHidden(true);
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-bold text-lg">👋 Getting started</h2>
          <p className="text-sm text-slate-500">
            {count} of {steps.length} steps complete
          </p>
        </div>
        <button onClick={hide} className="text-sm text-slate-400 hover:text-slate-700">
          Hide
        </button>
      </div>

      <div className="mt-3 h-2 bg-slate-200 rounded-full overflow-hidden">
        <div
          className="h-2 rounded-full bg-emerald-600 transition-all"
          style={{ width: `${(count / steps.length) * 100}%` }}
        />
      </div>

      <ul className="mt-4 grid md:grid-cols-2 gap-3">
        {steps.map((st, i) => (
          <li
            key={st.title}
            className={`flex gap-3 rounded-lg border p-3 ${
              st.done ? "bg-emerald-50 border-emerald-200" : "bg-slate-50 border-slate-200"
            }`}
          >
            <span
              className={`mt-0.5 w-6 h-6 shrink-0 rounded-full grid place-items-center text-xs font-bold ${
                st.done ? "bg-emerald-600 text-white" : "bg-white border border-slate-300 text-slate-500"
              }`}
            >
              {st.done ? "✓" : i + 1}
            </span>
            <div className="min-w-0">
              <p className={`text-sm font-semibold ${st.done ? "line-through text-slate-500" : ""}`}>{st.title}</p>
              <p className="text-xs text-slate-500 mt-0.5">{st.text}</p>
              {!st.done && st.href && (
                <Link href={st.href} className="inline-block mt-1.5 text-xs font-medium text-blue-700">
                  {st.cta} →
                </Link>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}