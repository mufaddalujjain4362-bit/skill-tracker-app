"use client";

import { useEffect, useRef } from "react";

const COLORS = ["#2563eb", "#16a34a", "#f59e0b", "#e11d48", "#7c3aed", "#06b6d4"];

// Pure "random-looking" number from an index, so the same pieces appear every time
function r(n: number) {
  const x = Math.sin(n * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

const PIECES = Array.from({ length: 48 }, (_, i) => ({
  id: i,
  left: r(i + 1) * 100,
  size: 6 + r(i + 7) * 6,
  color: COLORS[i % COLORS.length],
  delay: r(i + 13) * 0.4,
  dur: 1.8 + r(i + 19) * 1.4,
  drift: Math.round((r(i + 29) - 0.5) * 240),
  round: i % 3 === 0,
}));

type Props = {
  xp: number;
  skill: string;
  gain: number;
  streak: number;
  onDone: () => void;
};

export default function Celebration({ xp, skill, gain, streak, onDone }: Props) {
  const doneRef = useRef(onDone);

  useEffect(() => {
    doneRef.current = onDone;
  });

  useEffect(() => {
    const t = setTimeout(() => doneRef.current(), 3300);
    return () => clearTimeout(t);
  }, []);

  return (
    <>
      <div aria-hidden className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
        {PIECES.map((p) => (
          <span
            key={p.id}
            className="confetti-piece"
            style={
              {
                left: `${p.left}%`,
                width: p.size,
                height: p.round ? p.size : p.size * 1.6,
                background: p.color,
                borderRadius: p.round ? "9999px" : "2px",
                "--dur": `${p.dur}s`,
                "--delay": `${p.delay}s`,
                "--drift": `${p.drift}px`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      <div
        role="status"
        className="celebrate-toast pointer-events-none fixed bottom-8 left-1/2 z-50 w-[90%] max-w-sm bg-white border border-slate-200 rounded-2xl shadow-2xl p-5 text-center"
      >
        <p className="text-lg font-bold">🎉 Task complete!</p>
        <p className="mt-2">
          <span className="inline-block text-sm font-semibold text-blue-700 bg-blue-50 border border-blue-200 rounded-full px-3 py-1">
            +{xp} XP
          </span>
        </p>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm text-slate-600">
          {skill && gain > 0 && (
            <span>
              {skill} <span className="font-semibold text-emerald-700">+{gain}%</span>
            </span>
          )}
          {streak > 0 && <span>🔥 {streak}-day streak</span>}
        </div>
      </div>
    </>
  );
}