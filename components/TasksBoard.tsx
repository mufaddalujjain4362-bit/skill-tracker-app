"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Celebration from "@/components/Celebration";


type Status = "todo" | "in-progress" | "done";
type Task = {
  _id: string;
  title: string;
  status: Status;
  xpReward: number;
  dueDate?: string;
  skill?: { _id: string; name: string } | null;
};
type SkillOption = { _id: string; name: string; level: number };

const COLUMNS: { key: Status; label: string; dot: string }[] = [
  { key: "todo", label: "To Do", dot: "bg-amber-500" },
  { key: "in-progress", label: "In Progress", dot: "bg-blue-600" },
  { key: "done", label: "Done", dot: "bg-emerald-600" },
];

const XP_OPTIONS = [
  { value: 10, label: "+10 XP (Quick)" },
  { value: 20, label: "+20 XP (Easy)" },
  { value: 30, label: "+30 XP (Standard)" },
  { value: 50, label: "+50 XP (Challenge)" },
];

const field =
  "w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent";

function todayLocal() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function fmtDue(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { month: "short", day: "numeric" });
}

export default function TasksBoard() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [skills, setSkills] = useState<SkillOption[]>([]);
  const [query, setQuery] = useState("");
  const [skillFilter, setSkillFilter] = useState("all");

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [skillId, setSkillId] = useState("");
  const [xpReward, setXpReward] = useState(30);
  const [dueDate, setDueDate] = useState(todayLocal());
  const [error, setError] = useState("");

  const [dragId, setDragId] = useState<string | null>(null);
  const [overCol, setOverCol] = useState<Status | null>(null);

  const [party, setParty] = useState<{
    id: number;
    xp: number;
    skill: string;
    gain: number;
    streak: number;
  } | null>(null);

  async function load() {
    const [t, s] = await Promise.all([fetch("/api/tasks"), fetch("/api/skills")]);
    if (t.ok) setTasks(await t.json());
    if (s.ok) {
      const list: SkillOption[] = await s.json();
      setSkills(list);
      if (list.length && !skillId) setSkillId(list[0]._id);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const visible = useMemo(
    () =>
      tasks.filter(
        (t) =>
          t.title.toLowerCase().includes(query.toLowerCase()) &&
          (skillFilter === "all" || t.skill?._id === skillFilter)
      ),
    [tasks, query, skillFilter]
  );

  async function createTask(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, skill: skillId, xpReward, dueDate: dueDate || undefined }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not create task");
      return;
    }
    setTasks((prev) => [data, ...prev]);
    window.dispatchEvent(new Event("st:changed"));
    setTitle("");
    setOpen(false);
  }

    async function moveTask(id: string, status: Status) {
    const current = tasks.find((t) => t._id === id);
    if (!current || current.status === status) return;

    const prevStatus = current.status;
    const prevLevel = skills.find((s) => s._id === current.skill?._id)?.level ?? 0;

    const res = await fetch(`/api/tasks/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) return;
    const data = await res.json();

    setTasks((prev) => prev.map((t) => (t._id === id ? data.task : t)));
    if (data.skill) {
      setSkills((prev) =>
        prev.map((s) => (s._id === data.skill._id ? { ...s, level: data.skill.level } : s))
      );
    }

    // Celebrate only when a task is newly completed
    if (prevStatus !== "done" && status === "done") {
      setParty({
        id: Date.now(),
        xp: current.xpReward,
        skill: current.skill?.name ?? "",
        gain: data.skill ? Math.max(0, data.skill.level - prevLevel) : 0,
        streak: data.streak ?? 0,
      });
    }

    window.dispatchEvent(new Event("st:changed"));

    router.refresh(); // updates the XP and streak pills in the top bar
  }

  async function deleteTask(id: string) {
    if (!confirm("Delete this task?")) return;
    await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    setTasks((prev) => prev.filter((t) => t._id !== id));
    window.dispatchEvent(new Event("st:changed"));
  }

  function actions(t: Task) {
    const outline = "border border-slate-300 rounded-md px-3 py-1.5 text-sm font-medium hover:bg-slate-50";
    const solid = "bg-blue-700 hover:bg-blue-800 text-white rounded-md px-3 py-1.5 text-sm font-medium";
    if (t.status === "todo")
      return (
        <>
          <button onClick={() => moveTask(t._id, "in-progress")} className={outline}>Start →</button>
          <button onClick={() => moveTask(t._id, "done")} className={solid}>Done ✓</button>
        </>
      );
    if (t.status === "in-progress")
      return (
        <>
          <button onClick={() => moveTask(t._id, "todo")} className={outline}>← To Do</button>
          <button onClick={() => moveTask(t._id, "done")} className={solid}>Complete ✓</button>
        </>
      );
    return <button onClick={() => moveTask(t._id, "todo")} className={outline}>Reopen</button>;
  }

  return (
    <section className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap gap-3 md:justify-end">
        <input
          className={`${field} md:w-56`}
          placeholder="Search tasks..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select className={`${field} md:w-44`} value={skillFilter} onChange={(e) => setSkillFilter(e.target.value)}>
          <option value="all">All Skills</option>
          {skills.map((s) => (
            <option key={s._id} value={s._id}>{s.name}</option>
          ))}
        </select>
        <button
          onClick={() => setOpen(true)}
          className="bg-blue-700 hover:bg-blue-800 text-white font-medium rounded-lg px-4 py-2.5 text-sm"
        >
          + New Task
        </button>
      </div>

      {/* Columns */}
      <div className="grid md:grid-cols-3 gap-5">
        {COLUMNS.map((col) => {
          const items = visible.filter((t) => t.status === col.key);
          return (
            <div
              key={col.key}
              onDragOver={(e) => {
                e.preventDefault();
                setOverCol(col.key);
              }}
              onDragLeave={() => setOverCol(null)}
              onDrop={() => {
                if (dragId) moveTask(dragId, col.key);
                setDragId(null);
                setOverCol(null);
              }}
              className={`rounded-xl border p-4 min-h-64 transition-colors ${
                overCol === col.key ? "bg-blue-50 border-blue-300" : "bg-slate-100/70 border-slate-200"
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="flex items-center gap-2 font-semibold">
                  <span className={`w-2.5 h-2.5 rounded-full ${col.dot}`} />
                  {col.label}
                </h3>
                <span className="text-xs bg-white border border-slate-200 rounded-full px-2.5 py-0.5 text-slate-600">
                  {items.length}
                </span>
              </div>

              <ul className="space-y-3">
                {items.map((t) => {
                  const overdue = t.dueDate && t.status !== "done" && new Date(t.dueDate) < new Date(todayLocal());
                  return (
                    <li
                      key={t._id}
                      draggable
                      onDragStart={() => setDragId(t._id)}
                      onDragEnd={() => {
                        setDragId(null);
                        setOverCol(null);
                      }}
                      className={`bg-white border border-slate-200 rounded-xl p-4 shadow-sm cursor-grab active:cursor-grabbing ${
                        dragId === t._id ? "opacity-40" : ""
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="font-medium text-sm leading-snug">{t.title}</p>
                        <span className="shrink-0 text-xs font-semibold text-blue-700 bg-blue-50 rounded-md px-2 py-1">
                          +{t.xpReward} XP
                        </span>
                      </div>

                      <div className="flex items-center justify-between mt-3 text-xs">
                        <span className="bg-slate-100 border border-slate-200 rounded-md px-2 py-1 font-medium text-slate-700">
                          {t.skill?.name ?? "No skill"}
                        </span>
                        <span className={overdue ? "text-red-600 font-medium" : "text-slate-500"}>
                          {t.status === "done" ? "Completed" : t.dueDate ? `Due ${fmtDue(t.dueDate)}` : ""}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-100">
                        {actions(t)}
                        <button onClick={() => deleteTask(t._id)} className="ml-auto text-sm text-red-600 font-medium">
                          Delete
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {items.length === 0 && (
                <p className="text-sm text-slate-400 text-center mt-8">Drop tasks here</p>
              )}
            </div>
          );
        })}
      </div>

      {/* New task modal */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/50 grid place-items-center p-4"
          onClick={() => setOpen(false)}
        >
          <form
            onSubmit={createTask}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Add New Task</h2>
              <button type="button" onClick={() => setOpen(false)} className="text-slate-400 hover:text-slate-700 text-xl">
                ✕
              </button>
            </div>

            {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>}

            <div>
              <label className="block text-sm font-medium mb-1">Task Title</label>
              <input
                className={field}
                placeholder="e.g., Implement JWT session middleware"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Linked Skill (Required)</label>
              {skills.length === 0 ? (
                <p className="text-sm text-slate-500">
                  You have no skills yet.{" "}
                  <Link href="/skills" className="text-blue-700 underline">Add a skill first</Link>.
                </p>
              ) : (
                <select className={field} value={skillId} onChange={(e) => setSkillId(e.target.value)} required>
                  {skills.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name} ({s.level}%)
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1">XP Reward</label>
                <select className={field} value={xpReward} onChange={(e) => setXpReward(Number(e.target.value))}>
                  {XP_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Due Date</label>
                <input type="date" className={field} value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setOpen(false)} className="border border-slate-300 rounded-lg px-4 py-2 text-sm font-medium hover:bg-slate-50">
                Cancel
              </button>
              <button
                disabled={skills.length === 0}
                className="bg-blue-700 hover:bg-blue-800 text-white rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-50"
              >
                Create Task
              </button>
            </div>
          </form>
        </div>
      )}
      {party && (
        <Celebration
          key={party.id}
          xp={party.xp}
          skill={party.skill}
          gain={party.gain}
          streak={party.streak}
          onDone={() => setParty(null)}
        />
      )}
    </section>
  );
}