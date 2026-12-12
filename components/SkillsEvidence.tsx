"use client";

import { useEffect, useState } from "react";

type Skill = { _id: string; name: string; level: number; levelLabel: string };
type Task = { _id: string; status: string; skill?: { _id: string } | null };
type EvType = "certificate" | "project" | "course";
type Evidence = {
  _id: string;
  type: EvType;
  title: string;
  url?: string;
  issuedBy?: string;
  skill?: { _id: string; name: string } | null;
};

const BARS = ["bg-blue-600", "bg-emerald-600", "bg-amber-600", "bg-slate-700", "bg-cyan-600", "bg-violet-600"];
const TYPE_STYLE: Record<EvType, string> = {
  certificate: "text-emerald-700",
  project: "text-teal-700",
  course: "text-sky-700",
};

function barFor(name: string) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return BARS[h % BARS.length];
}

const field =
  "w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent";

export default function SkillsEvidence() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [evidence, setEvidence] = useState<Evidence[]>([]);

  // add skill form
  const [name, setName] = useState("");
  const [levelLabel, setLevelLabel] = useState("Intermediate");
  const [progress, setProgress] = useState(20);
  const [skillError, setSkillError] = useState("");

  // attach evidence form
  const [evSkill, setEvSkill] = useState("");
  const [evType, setEvType] = useState<EvType>("certificate");
  const [evTitle, setEvTitle] = useState("");
  const [evIssuer, setEvIssuer] = useState("");
  const [evUrl, setEvUrl] = useState("");
  const [evError, setEvError] = useState("");

  async function load() {
    const [s, t, e] = await Promise.all([
      fetch("/api/skills"),
      fetch("/api/tasks"),
      fetch("/api/evidence"),
    ]);
    if (s.ok) {
      const list: Skill[] = await s.json();
      setSkills(list);
      if (list.length) setEvSkill((cur) => cur || list[0]._id);
    }
    if (t.ok) setTasks(await t.json());
    if (e.ok) setEvidence(await e.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function addSkill(e: React.FormEvent) {
    e.preventDefault();
    setSkillError("");
    const res = await fetch("/api/skills", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, levelLabel, level: progress }),
    });
    const data = await res.json();
    if (!res.ok) {
      setSkillError(data.error || "Could not add skill");
      return;
    }
    setName("");
    setProgress(20);
    load();
  }

  async function deleteSkill(id: string, skillName: string) {
    if (!confirm(`Delete "${skillName}" along with its tasks and evidence?`)) return;
    await fetch(`/api/skills/${id}`, { method: "DELETE" });
    load();
  }

  async function addEvidence(e: React.FormEvent) {
    e.preventDefault();
    setEvError("");
    const res = await fetch("/api/evidence", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        skill: evSkill,
        type: evType,
        title: evTitle,
        issuedBy: evIssuer,
        url: evUrl,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setEvError(data.error || "Could not attach evidence");
      return;
    }
    setEvTitle("");
    setEvIssuer("");
    setEvUrl("");
    load();
  }

  async function deleteEvidence(id: string) {
    if (!confirm("Remove this evidence?")) return;
    await fetch(`/api/evidence/${id}`, { method: "DELETE" });
    setEvidence((prev) => prev.filter((x) => x._id !== id));
  }

  return (
    <div className="grid lg:grid-cols-[360px_1fr] gap-6 items-start">
      {/* Left: forms */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-8">
        <form onSubmit={addSkill} className="space-y-4">
          <h2 className="text-lg font-bold">Add New Skill</h2>
          {skillError && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{skillError}</p>
          )}
          <div>
            <label className="block text-sm font-medium mb-1">Skill Name</label>
            <input className={field} placeholder="e.g., TypeScript, Docker" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Current Level</label>
            <select className={field} value={levelLabel} onChange={(e) => setLevelLabel(e.target.value)}>
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Initial Progress (%)</label>
            <input type="number" min={0} max={100} className={field} value={progress} onChange={(e) => setProgress(Number(e.target.value))} />
          </div>
          <button className="w-full bg-blue-700 hover:bg-blue-800 text-white font-medium rounded-lg py-2.5">Add Skill</button>
        </form>

        <form onSubmit={addEvidence} className="space-y-4 border-t border-slate-200 pt-6">
          <h2 className="text-lg font-bold">Attach Evidence</h2>
          {evError && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{evError}</p>
          )}
          {skills.length === 0 ? (
            <p className="text-sm text-slate-500">Add a skill first, then attach evidence to it.</p>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium mb-1">Linked Skill</label>
                <select className={field} value={evSkill} onChange={(e) => setEvSkill(e.target.value)} required>
                  {skills.map((s) => (
                    <option key={s._id} value={s._id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Evidence Type</label>
                <select className={field} value={evType} onChange={(e) => setEvType(e.target.value as EvType)}>
                  <option value="certificate">Certificate</option>
                  <option value="course">Course</option>
                  <option value="project">Project</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Title</label>
                <input className={field} placeholder="e.g., Java Programming Essentials" value={evTitle} onChange={(e) => setEvTitle(e.target.value)} required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Issued by / Platform (optional)</label>
                <input className={field} placeholder="e.g., Coursera" value={evIssuer} onChange={(e) => setEvIssuer(e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Proof link (optional)</label>
                <input type="url" className={field} placeholder="https://..." value={evUrl} onChange={(e) => setEvUrl(e.target.value)} />
              </div>
              <button className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium rounded-lg py-2.5">
                Attach Evidence
              </button>
            </>
          )}
        </form>
      </div>

      {/* Right: skill cards */}
      <div>
        {skills.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center text-slate-500">
            No skills yet. Add your first skill using the form.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-5 items-start">
            {skills.map((s) => {
              const linked = tasks.filter((t) => t.skill?._id === s._id);
              const done = linked.filter((t) => t.status === "done").length;
              const items = evidence.filter((x) => x.skill?._id === s._id);
              return (
                <div key={s._id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold">{s.name}</h3>
                      <p className="text-sm text-slate-500">
                        {done}/{linked.length} linked tasks completed
                      </p>
                    </div>
                    <span className="text-xs font-medium bg-slate-100 border border-slate-200 text-slate-600 rounded-full px-3 py-1">
                      {s.levelLabel}
                    </span>
                  </div>

                  <div className="mt-4">
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="text-slate-600">Skill Progress</span>
                      <span className="font-semibold">{s.level}%</span>
                    </div>
                    <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div className={`h-2 rounded-full ${barFor(s.name)}`} style={{ width: `${s.level}%` }} />
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <p className="text-sm font-semibold mb-2">Linked Evidence ({items.length})</p>
                    {items.length === 0 && <p className="text-sm text-slate-400">No evidence attached yet.</p>}
                    <ul className="space-y-2">
                      {items.map((x) => (
                        <li key={x._id} className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm">
                          <span className={`text-[11px] font-bold uppercase ${TYPE_STYLE[x.type]}`}>{x.type}</span>
                          <span className="flex-1 truncate" title={x.title}>
                            {x.title}
                            {x.issuedBy ? <span className="text-slate-400"> · {x.issuedBy}</span> : null}
                          </span>
                          {x.url && (
                            <a href={x.url} target="_blank" rel="noopener noreferrer" className="text-blue-700 font-medium whitespace-nowrap">
                              Open ↗
                            </a>
                          )}
                          <button onClick={() => deleteEvidence(x._id)} className="text-slate-400 hover:text-red-600" title="Remove">
                            ✕
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button onClick={() => deleteSkill(s._id, s.name)} className="mt-4 text-xs text-red-600 font-medium">
                    Delete skill
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}