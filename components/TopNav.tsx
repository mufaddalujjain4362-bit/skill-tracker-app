"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

const LINKS = [
  { href: "/board", label: "Task Board" },
  { href: "/skills", label: "Skills & Evidence" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/leaderboard", label: "Leaderboard" },
];

export default function TopNav({ name, xp, streak }: { name: string; xp: number; streak: number }) {
  const pathname = usePathname();

  const link = (href: string) =>
    `px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap ${
      pathname.startsWith(href) ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:text-slate-900"
    }`;

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center gap-6">
        <Link href="/board" className="flex items-center gap-2 shrink-0">
          <span className="w-9 h-9 rounded-lg bg-slate-900 text-white text-sm font-bold grid place-items-center">ST</span>
          <span className="font-bold text-lg">Skill Tracker</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={link(l.href)}>{l.label}</Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <span className="hidden sm:inline text-sm font-medium px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700">
            {streak}-day streak
          </span>
          <span className="hidden sm:inline text-sm font-medium px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700">
            {xp.toLocaleString("en-IN")} XP
          </span>
          <span className="hidden sm:flex items-center gap-2 border border-slate-200 rounded-full pl-1 pr-3 py-1 text-sm font-medium">
            <span className="w-7 h-7 rounded-full bg-blue-700 text-white grid place-items-center text-xs">
              {name.charAt(0).toUpperCase()}
            </span>
            {name.split(" ")[0]}
          </span>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 hover:bg-slate-50"
          >
            Log out
          </button>
        </div>
      </div>

      <nav className="md:hidden flex gap-1 px-4 pb-2 overflow-x-auto">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className={link(l.href)}>{l.label}</Link>
        ))}
      </nav>
    </header>
  );
}