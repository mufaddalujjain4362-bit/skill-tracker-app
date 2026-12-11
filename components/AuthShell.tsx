import Link from "next/link";

const POINTS = [
  "Kanban tasks linked directly to tracked skills",
  "Certificates, courses & projects as skill evidence",
  "Real-time progress %, daily streak & XP leaderboard",
];

export default function AuthShell({
  mode,
  title,
  subtitle,
  children,
}: {
  mode: "login" | "signup";
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  const tab = (active: boolean) =>
    `px-4 py-1.5 rounded-md text-sm font-medium ${
      active ? "bg-white shadow-sm text-slate-900" : "text-slate-500 hover:text-slate-900"
    }`;

  return (
    <main className="min-h-screen grid place-items-center p-4">
      <div className="w-full max-w-4xl grid md:grid-cols-2 rounded-2xl overflow-hidden shadow-xl bg-white border border-slate-200">
        <aside className="bg-slate-900 text-white p-8 flex flex-col">
          <div className="flex items-center gap-2">
            <span className="w-9 h-9 rounded-lg bg-blue-600 text-sm font-bold grid place-items-center">ST</span>
            <span className="font-semibold text-lg">Skill Tracker</span>
          </div>

          <h2 className="mt-10 text-3xl font-bold leading-tight">
            Track real work.
            <br />
            Measure real skill growth.
          </h2>
          <p className="mt-4 text-slate-300 text-sm leading-relaxed">
            Centralize your technical skills, connect Kanban tasks and verified certificates,
            and watch your progress, streak, and XP update automatically.
          </p>

          <ul className="mt-8 space-y-3 text-sm">
            {POINTS.map((p) => (
              <li key={p} className="flex items-center gap-3">
                <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 grid place-items-center text-xs">
                  ✓
                </span>
                {p}
              </li>
            ))}
          </ul>

          <p className="mt-auto pt-8 text-xs text-slate-400 border-t border-slate-700">
            B.Tech. CSE Minor Project (CS-508) · Sushila Devi Bansal College of Technology, Indore
          </p>
        </aside>

        <section className="p-8">
          <div className="inline-flex bg-slate-100 rounded-lg p-1 mb-6">
            <Link href="/login" className={tab(mode === "login")}>Log in</Link>
            <Link href="/signup" className={tab(mode === "signup")}>Create account</Link>
          </div>
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="text-slate-500 text-sm mt-1 mb-6">{subtitle}</p>
          {children}
        </section>
      </div>
    </main>
  );
}