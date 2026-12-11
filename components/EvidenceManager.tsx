"use client";

import { useEffect, useState } from "react";

type EvidenceType = "certificate" | "project" | "course";
type Evidence = {
  _id: string;
  type: EvidenceType;
  title: string;
  url?: string;
  issuedBy?: string;
  date: string;
  skill?: { _id: string; name: string } | null;
};
type SkillOption = { _id: string; name: string };

const ICONS: Record<EvidenceType, string> = {
  certificate: "🏅",
  project: "🛠️",
  course: "📚",
};

export default function EvidenceManager() {
  const [items, setItems] = useState<Evidence[]>([]);
  const [skills, setSkills] = useState<SkillOption[]>([]);
  const [skillId, setSkillId] = useState("");
  const [type, setType] = useState<EvidenceType>("certificate");
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [issuedBy, setIssuedBy] = useState("");
  const [error, setError] = useState("");

  async function load() {
    const [e, s] = await Promise.all([fetch("/api/evidence"), fetch("/api/skills")]);
    if (e.ok) setItems(await e.json());
    if (s.ok) setSkills(await s.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function addEvidence(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/evidence", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ skill: skillId, type, title, url, issuedBy }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not add evidence");
      return;
    }
    setItems((prev) => [data, ...prev]);
    setTitle("");
    setUrl("");
    setIssuedBy("");
  }

  async function deleteItem(id: string) {
    if (!confirm("Delete this evidence?")) return;
    await fetch(`/api/evidence/${id}`, { method: "DELETE" });
    setItems((prev) => prev.filter((i) => i._id !== id));
  }

  return (
    <section className="space-y-6">
      <form onSubmit={addEvidence} className="grid sm:grid-cols-2 gap-2">
        <select
          className="border rounded p-2"
          value={skillId}
          onChange={(e) => setSkillId(e.target.value)}
          required
        >
          <option value="">Select skill</option>
          {skills.map((s) => (
            <option key={s._id} value={s._id}>
              {s.name}
            </option>
          ))}
        </select>
        <select
          className="border rounded p-2"
          value={type}
          onChange={(e) => setType(e.target.value as EvidenceType)}
        >
          <option value="certificate">Certificate</option>
          <option value="project">Project</option>
          <option value="course">Course</option>
        </select>
        <input
          className="border rounded p-2 sm:col-span-2"
          placeholder="Title (e.g. Python for Everybody)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <input
          className="border rounded p-2"
          placeholder="Issued by / platform (optional)"
          value={issuedBy}
          onChange={(e) => setIssuedBy(e.target.value)}
        />
        <input
          className="border rounded p-2"
          type="url"
          placeholder="Link (optional)"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <button className="bg-blue-600 text-white rounded px-4 py-2 sm:col-span-2">
          Add evidence
        </button>
      </form>
      {error && <p className="text-red-600 text-sm">{error}</p>}

      {skills.length === 0 && (
        <p className="text-gray-500 text-sm">Add a skill first, then you can attach evidence to it.</p>
      )}
      {items.length === 0 && skills.length > 0 && (
        <p className="text-gray-500">No evidence yet.</p>
      )}

      <ul className="grid sm:grid-cols-2 gap-3">
        {items.map((i) => (
          <li key={i._id} className="bg-white border rounded-lg p-4 shadow-sm">
            <div className="flex justify-between items-start">
              <p className="font-semibold">
                {ICONS[i.type]} {i.title}
              </p>
              <button onClick={() => deleteItem(i._id)} className="text-red-600 text-xs">
                Delete
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {i.skill?.name ?? "Unknown skill"} · {i.type}
              {i.issuedBy ? ` · ${i.issuedBy}` : ""} · {new Date(i.date).toLocaleDateString()}
            </p>
            {i.url && (
              <a
                href={i.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 text-sm underline"
              >
                View proof
              </a>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}