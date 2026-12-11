"use client";

import { useEffect, useState } from "react";

type Status = "todo" | "in-progress" | "done";
type Task = {
  _id: string;
  title: string;
  status: Status;
  xpReward: number;
  skill?: { _id: string; name: string } | null;
};
type SkillOption = { _id: string; name: string };

const COLUMNS: { key: Status; label: string }[] = [
  { key: "todo", label: "To do" },
  { key: "in-progress", label: "In progress" },
  { key: "done", label: "Done" },
];

export default function TasksBoard({
  initialXp,
  initialStreak,
}: {
  initialXp: number;
  initialStreak: number;
}) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [skills, setSkills] = useState<SkillOption[]>([]);
  const [xp, setXp] = useState(initialXp);
  const [streak, setStreak] = useState(initialStreak);
  const [title, setTitle] = useState("");
  const [skillId, setSkillId] = useState("");
  const [xpReward, setXpReward] = useState(10);
  const [error, setError] = useState("");

  async function load() {
    const [t, s] = await Promise.all([fetch("/api/tasks"), fetch("/api/skills")]);
    if (t.ok) setTasks(await t.json());
    if (s.ok) setSkills(await s.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function addTask(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, skill: skillId || undefined, xpReward }),
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Could not add task");
      return;
    }
    const task = await res.json();
    setTasks((prev) => [task, ...prev]);
    setTitle("");
  }

  async function moveTask(id: string, status: Status) {
    const res = await fetch(`/api/tasks/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) return;
    const data = await res.json();
    setTasks((prev) => prev.map((t) => (t._id === id ? data.task : t)));
    setXp(data.xp);
    setStreak(data.streak);
  }

  async function deleteTask(id: string) {
    if (!confirm("Delete this task?")) return;
    await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    setTasks((prev) => prev.filter((t) => t._id !== id));
  }

  const level = Math.floor(xp / 100) + 1;

  return (
    <section className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="bg-white border rounded-lg p-3 shadow-sm">
          <p className="text-2xl font-bold">{xp}</p>
          <p className="text-xs text-gray-500">Total XP</p>
        </div>
        <div className="bg-white border rounded-lg p-3 shadow-sm">
          <p className="text-2xl font-bold">Lv {level}</p>
          <p className="text-xs text-gray-500">Level (100 XP each)</p>
        </div>
        <div className="bg-white border rounded-lg p-3 shadow-sm">
          <p className="text-2xl font-bold">{streak} 🔥</p>
          <p className="text-xs text-gray-500">Day streak</p>
        </div>
      </div>

      {/* Add task */}
      <form onSubmit={addTask} className="flex flex-wrap gap-2">
        <input
          className="border rounded p-2 flex-1 min-w-40"
          placeholder="New task (e.g. Finish React hooks tutorial)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <select
          className="border rounded p-2"
          value={skillId}
          onChange={(e) => setSkillId(e.target.value)}
        >
          <option value="">No skill</option>
          {skills.map((s) => (
            <option key={s._id} value={s._id}>
              {s.name}
            </option>
          ))}
        </select>
        <input
          type="number"
          min={1}
          className="border rounded p-2 w-24"
          value={xpReward}
          onChange={(e) => setXpReward(Number(e.target.value))}
          title="XP reward"
        />
        <button className="bg-blue-600 text-white rounded px-4 py-2">Add task</button>
      </form>
      {error && <p className="text-red-600 text-sm">{error}</p>}

      {/* Kanban columns */}
      <div className="grid md:grid-cols-3 gap-4">
        {COLUMNS.map((col, colIndex) => (
          <div key={col.key} className="bg-gray-50 border rounded-lg p-3">
            <h3 className="font-semibold mb-3">
              {col.label}{" "}
              <span className="text-gray-400 text-sm">
                ({tasks.filter((t) => t.status === col.key).length})
              </span>
            </h3>
            <ul className="space-y-2">
              {tasks
                .filter((t) => t.status === col.key)
                .map((t) => (
                  <li key={t._id} className="bg-white border rounded p-3 shadow-sm">
                    <p className="font-medium text-sm">{t.title}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {t.skill?.name ? `${t.skill.name} · ` : ""}+{t.xpReward} XP
                    </p>
                    <div className="flex gap-2 mt-2 text-xs">
                      {colIndex > 0 && (
                        <button
                          onClick={() => moveTask(t._id, COLUMNS[colIndex - 1].key)}
                          className="border rounded px-2 py-1"
                        >
                          ← Back
                        </button>
                      )}
                      {colIndex < COLUMNS.length - 1 && (
                        <button
                          onClick={() => moveTask(t._id, COLUMNS[colIndex + 1].key)}
                          className="bg-blue-600 text-white rounded px-2 py-1"
                        >
                          Next →
                        </button>
                      )}
                      <button
                        onClick={() => deleteTask(t._id)}
                        className="text-red-600 ml-auto"
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}