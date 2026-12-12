import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/auth";

export const instant = false;

const FEATURES = [
  { icon: "📋", title: "Kanban task board", text: "Drag tasks across To Do, In Progress and Done. Every task is linked to a skill." },
  { icon: "📈", title: "Evidence-based progress", text: "Finishing tasks raises skill progress automatically, so the numbers reflect real work." },
  { icon: "🏅", title: "Proof of work", text: "Attach certificates, courses and project links to each skill as verifiable evidence." },
  { icon: "🔥", title: "XP & daily streaks", text: "Earn XP for every completed task and build a daily learning streak." },
  { icon: "🏆", title: "Cohort leaderboard", text: "See how your XP and streak compare with other learners in the cohort." },
  { icon: "📊", title: "Live analytics", text: "A dashboard with skill breakdowns, weekly XP and a recent activity log." },
];

const STEPS = [
  { n: "1", title: "Add your skills", text: "List the technologies you are learning, such as React, MongoDB or Python." },
  { n: "2", title: "Plan and finish tasks", text: "Create tasks linked to a skill and move them across the board as you work." },
  { n: "3", title: "Attach proof, watch growth", text: "Add certificates and projects, and watch progress, XP and rank update." },
];

const TEAM = ["Ishika Porwal", "Rajat Agarwal", "Nidhi Ameriya", "Krishna Kashyap"];

export default async function Home() {
  await connection();
  const session = await auth();
  if (session?.user) redirect("/board");

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="relative overflow-hidden bg-slate-900 text-white">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[700px] h-[700px] rounded-full bg-blue-600/30 blur-3xl pointer-events-none" />
        <div className="absolute top-40 -right-32 w-[400px] h-[400px] rounded-full bg-emerald-500/20 blur-3xl pointer-events-none" />

        <header className="relative max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-9 h-9 rounded-lg bg-blue-600 text-sm font-bold grid place-items-center">ST</span>
            <span className="font-semibold text-lg">Skill Tracker</span>
          </div>
          <nav className="flex items-center gap-2 text-sm">
            <a href="#features" className="hidden sm:block px-3 py-2 text-slate-300 hover:text-white">Features</a>
            <a href="#how" className="hidden sm:block px-3 py-2 text-slate-300 hover:text-white">How it works</a>
            <Link href="/login" className="px-3 py-2 text-slate-200 hover:text-white">Log in</Link>
            <Link href="/signup" className="bg-white text-slate-900 font-medium rounded-lg px-4 py-2 hover:bg-slate-100">
              Get started
            </Link>
          </nav>
        </header>

        <div className="relative max-w-6xl mx-auto px-6 pt-12 pb-20 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="mt-5 text-4xl sm:text-5xl font-bold leading-tight">
              Track real work.
              <br />
              <span className="text-blue-400">Measure real skill growth.</span>
            </h1>
            <p className="mt-5 text-slate-300 text-lg leading-relaxed max-w-xl">
              One place to plan tasks, build skills and prove your progress with certificates and projects,
              with XP, streaks and a leaderboard to keep you moving.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/signup" className="bg-blue-600 hover:bg-blue-500 font-medium rounded-lg px-6 py-3">
                Create free account
              </Link>
              <Link href="/login" className="border border-slate-600 hover:bg-slate-800 font-medium rounded-lg px-6 py-3">
                Log in
              </Link>
            </div>
          </div>

          {/* Preview card */}
          <div className="relative">
            <div className="bg-white text-slate-900 rounded-2xl shadow-2xl p-5 lg:rotate-1 border border-slate-200">
              <p className="text-xs font-medium text-slate-400 mb-3">PREVIEW · sample data</p>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                  <p className="text-xl font-bold text-amber-700">12 🔥</p>
                  <p className="text-[11px] text-slate-500">Day streak</p>
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-3">
                  <p className="text-xl font-bold text-blue-700">2,470</p>
                  <p className="text-[11px] text-slate-500">Total XP</p>
                </div>
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                  <p className="text-xl font-bold text-emerald-700">#3</p>
                  <p className="text-[11px] text-slate-500">Cohort rank</p>
                </div>
              </div>
              <div className="mt-5 space-y-3">
                {[
                  ["React.js", 74, "bg-blue-600"],
                  ["Node.js", 64, "bg-emerald-600"],
                  ["MongoDB", 55, "bg-amber-600"],
                ].map(([name, pct, color]) => (
                  <div key={name as string}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium">{name}</span>
                      <span className="text-slate-500">{pct}%</span>
                    </div>
                    <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div className={`h-2 rounded-full ${color}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-5 flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm">
                <span className="text-emerald-600 font-bold text-xs">CERTIFICATE</span>
                <span className="truncate">MongoDB CRUD & Schema Modeling</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold">Everything you need to grow, in one place</h2>
          <p className="mt-3 text-slate-500">
            Skill Tracker connects what you plan, what you finish and what you can prove.
          </p>
        </div>
        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f) => (
            <div key={f.title} className="border border-slate-200 rounded-xl p-6 hover:shadow-lg hover:-translate-y-0.5 transition">
              <span className="w-11 h-11 rounded-lg bg-blue-50 grid place-items-center text-xl">{f.icon}</span>
              <h3 className="mt-4 font-semibold text-lg">{f.title}</h3>
              <p className="mt-2 text-sm text-slate-500 leading-relaxed">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="bg-slate-50 border-y border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-20">
          <h2 className="text-3xl font-bold text-center">How it works</h2>
          <div className="mt-12 grid md:grid-cols-3 gap-8">
            {STEPS.map((s) => (
              <div key={s.n} className="text-center">
                <span className="w-12 h-12 rounded-full bg-slate-900 text-white font-bold text-lg grid place-items-center mx-auto">
                  {s.n}
                </span>
                <h3 className="mt-4 font-semibold text-lg">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-500 leading-relaxed max-w-xs mx-auto">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="bg-slate-900 text-white rounded-2xl p-10 text-center relative overflow-hidden">
          <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full bg-blue-600/30 blur-3xl pointer-events-none" />
          <h2 className="relative text-3xl font-bold">Ready to turn learning into proof?</h2>
          <p className="relative mt-3 text-slate-300">Create your account and add your first skill in under a minute.</p>
          <Link href="/signup" className="relative inline-block mt-6 bg-blue-600 hover:bg-blue-500 font-medium rounded-lg px-8 py-3">
            Get started
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-8 text-sm text-slate-500 space-y-1 text-center">
          <p className="font-medium text-slate-700">Skill Tracker · B.Tech CSE Minor Project (CS-508)</p>
          <p>Sushila Devi Bansal College of Technology, Indore</p>
          <p>Team: {TEAM.join(" · ")}</p>
          <p>Guide: Prof. Jahar Singh Lodhi</p>
        </div>
      </footer>
    </div>
  );
}