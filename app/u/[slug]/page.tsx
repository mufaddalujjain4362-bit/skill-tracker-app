import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Skill from "@/models/Skill";
import Task from "@/models/Task";
import Evidence from "@/models/Evidence";

export const instant = false;

const BARS = ["bg-blue-600", "bg-emerald-600", "bg-amber-600", "bg-slate-700", "bg-cyan-600", "bg-violet-600"];
function barFor(name: string) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return BARS[h % BARS.length];
}

// Only http(s) links are clickable; anything else is ignored
function safeUrl(u?: string) {
  return u && /^https?:\/\//i.test(u) ? u : null;
}

const TYPE_STYLE: Record<string, string> = {
  certificate: "text-emerald-700 bg-emerald-50 border-emerald-200",
  project: "text-teal-700 bg-teal-50 border-teal-200",
  course: "text-sky-700 bg-sky-50 border-sky-200",
};

type PublicUser = { _id: unknown; name: string; xp?: number; streak?: number };
type SkillRow = { _id: unknown; name: string; level: number; levelLabel?: string };
type EvRow = {
  _id: unknown; type: string; title: string; url?: string; issuedBy?: string;
  date?: Date; skill?: { name: string } | null;
};

export default async function PortfolioPage({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;

  await connectDB();
  const user = (await User.findOne({ slug: slug.toLowerCase(), portfolioPublic: true })
    .select("name xp streak")
    .lean()) as PublicUser | null;
  if (!user) notFound();

  const [skills, evidence, tasksDone, ahead] = await Promise.all([
    Skill.find({ user: user._id }).sort({ level: -1 }).lean() as Promise<SkillRow[]>,
    Evidence.find({ user: user._id }).populate("skill", "name").sort({ date: -1 }).lean() as Promise<EvRow[]>,
    Task.countDocuments({ user: user._id, status: "done" }),
    User.countDocuments({ xp: { $gt: user.xp ?? 0 } }),
  ]);

  const stats = [
    { label: "Total XP", value: (user.xp ?? 0).toLocaleString("en-IN"), style: "bg-blue-50 border-blue-200 text-blue-700" },
    { label: "Day streak", value: `${user.streak ?? 0} 🔥`, style: "bg-amber-50 border-amber-200 text-amber-700" },
    { label: "Tasks done", value: String(tasksDone), style: "bg-emerald-50 border-emerald-200 text-emerald-700" },
    { label: "Cohort rank", value: `#${ahead + 1}`, style: "bg-slate-50 border-slate-200 text-slate-700" },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-slate-900 text-white">
        <div className="max-w-4xl mx-auto px-6 py-10">
          <div className="flex items-center gap-2 text-sm text-slate-300 mb-8">
            <span className="w-7 h-7 rounded-md bg-blue-600 text-white text-xs font-bold grid place-items-center">ST</span>
            Skill Tracker · Learner portfolio
          </div>
          <div className="flex items-center gap-5">
            <span className="w-20 h-20 rounded-full bg-blue-600 text-3xl font-bold grid place-items-center shrink-0">
              {user.name.charAt(0).toUpperCase()}
            </span>
            <div>
              <h1 className="text-3xl font-bold">{user.name}</h1>
              <p className="text-slate-300 mt-1">
                {skills.length} skills tracked · {evidence.length} pieces of evidence
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8 space-y-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 -mt-14">
          {stats.map((s) => (
            <div key={s.label} className={`rounded-xl border p-4 text-center shadow-sm ${s.style}`}>
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-xs mt-1 opacity-80">{s.label}</p>
            </div>
          ))}
        </div>

        <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <h2 className="text-xl font-bold mb-5">Skills</h2>
          {skills.length === 0 && <p className="text-sm text-slate-400">No skills added yet.</p>}
          <div className="grid md:grid-cols-2 gap-x-8 gap-y-5">
            {skills.map((s) => (
              <div key={String(s._id)}>
                <div className="flex justify-between items-center text-sm mb-1.5">
                  <span className="font-semibold">
                    {s.name}{" "}
                    <span className="ml-1 text-xs font-medium bg-slate-100 border border-slate-200 text-slate-600 rounded-full px-2 py-0.5">
                      {s.levelLabel ?? "Beginner"}
                    </span>
                  </span>
                  <span className="font-semibold">{s.level}%</span>
                </div>
                <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div className={`h-2 rounded-full ${barFor(s.name)}`} style={{ width: `${s.level}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <h2 className="text-xl font-bold mb-1">Evidence</h2>
          <p className="text-xs text-slate-400 mb-5">
            Links are added by the learner and are not independently verified by Skill Tracker.
          </p>
          {evidence.length === 0 && <p className="text-sm text-slate-400">No evidence attached yet.</p>}
          <ul className="space-y-3">
            {evidence.map((e) => {
              const link = safeUrl(e.url);
              return (
                <li key={String(e._id)} className="flex flex-wrap items-center gap-3 border border-slate-200 rounded-lg px-4 py-3">
                  <span className={`text-[11px] font-bold uppercase border rounded-md px-2 py-1 ${TYPE_STYLE[e.type] ?? ""}`}>
                    {e.type}
                  </span>
                  <div className="flex-1 min-w-48">
                    <p className="font-medium text-sm">{e.title}</p>
                    <p className="text-xs text-slate-500">
                      {e.skill?.name ?? "Skill"}
                      {e.issuedBy ? ` · ${e.issuedBy}` : ""}
                      {e.date ? ` · ${new Date(e.date).toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" })}` : ""}
                    </p>
                  </div>
                  {link && (
                    <a href={link} target="_blank" rel="noopener noreferrer nofollow" className="text-sm font-medium text-blue-700">
                      View proof ↗
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        <footer className="text-center text-sm text-slate-500 pb-6">
          <p>
            Built with <span className="font-semibold text-slate-700">Skill Tracker</span> · CS-508 Minor Project, SDBCT Indore
          </p>
          <Link href="/signup" className="inline-block mt-2 text-blue-700 font-medium">
            Create your own portfolio →
          </Link>
        </footer>
      </main>
    </div>
  );
}