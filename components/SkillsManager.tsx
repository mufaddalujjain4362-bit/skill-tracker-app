"use client";

import { useEffect, useState } from "react";

type Skill = {
  _id: string;
  name: string;
  category: string;
  level: number;
  targetLevel: number;
};

export default function SkillsManager() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [error, setError] = useState("");

  async function loadSkills() {
    const res = await fetch("/api/skills");
    if (res.ok) setSkills(await res.json());
  }

  useEffect(() => {
    loadSkills();
  }, []);

  async function addSkill(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/skills", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, category }),
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Could not add skill");
      return;
    }
    setName("");
    setCategory("");
    loadSkills();
  }

  async function updateLevel(id: string, level: number) {
    // update the screen immediately, then save
    setSkills((prev) => prev.map((s) => (s._id === id ? { ...s, level } : s)));
    await fetch(`/api/skills/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ level }),
    });
  }

  async function deleteSkill(id: string) {
    if (!confirm("Delete this skill?")) return;
    await fetch(`/api/skills/${id}`, { method: "DELETE" });
    loadSkills();
  }

  return (
    <section className="space-y-6">
      <form onSubmit={addSkill} className="flex flex-wrap gap-2">
        <input
          className="border rounded p-2 flex-1 min-w-40"
          placeholder="Skill name (e.g. React)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          className="border rounded p-2 w-40"
          placeholder="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        />
        <button className="bg-blue-600 text-white rounded px-4 py-2">Add skill</button>
      </form>
      {error && <p className="text-red-600 text-sm">{error}</p>}

      {skills.length === 0 && <p className="text-gray-500">No skills yet. Add your first one above.</p>}

      <ul className="space-y-3">
        {skills.map((s) => (
          <li key={s._id} className="border rounded-lg p-4 bg-white shadow-sm">
            <div className="flex justify-between items-center">
              <div>
                <p className="font-semibold">{s.name}</p>
                <p className="text-xs text-gray-500">{s.category}</p>
              </div>
              <button onClick={() => deleteSkill(s._id)} className="text-red-600 text-sm">
                Delete
              </button>
            </div>
            <div className="mt-3 flex items-center gap-3">
              <div className="flex-1 bg-gray-200 rounded h-2">
                <div className="bg-blue-600 h-2 rounded" style={{ width: `${s.level}%` }} />
              </div>
              <span className="text-sm w-12 text-right">{s.level}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={s.level}
              onChange={(e) => updateLevel(s._id, Number(e.target.value))}
              className="w-full mt-2"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}