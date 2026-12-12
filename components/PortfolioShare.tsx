"use client";

import { useEffect, useState } from "react";

export default function PortfolioShare() {
  const [enabled, setEnabled] = useState(false);
  const [slug, setSlug] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setOrigin(window.location.origin);
    fetch("/api/portfolio")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          setEnabled(d.enabled);
          setSlug(d.slug);
        }
        setLoaded(true);
      });
  }, []);

  async function toggle() {
    setBusy(true);
    const res = await fetch("/api/portfolio", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enabled: !enabled }),
    });
    if (res.ok) {
      const d = await res.json();
      setEnabled(d.enabled);
      setSlug(d.slug);
    }
    setBusy(false);
  }

  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  }

  if (!loaded) return null;
  const url = slug && origin ? `${origin}/u/${slug}` : "";

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-bold text-lg">🌐 Public portfolio</h2>
          <p className="text-sm text-slate-500 mt-1 max-w-xl">
            Share a page with your skills, progress and evidence. Anyone with the link can view it.
            Your email is never shown.
          </p>
        </div>
        <button
          role="switch"
          aria-checked={enabled}
          aria-label="Make portfolio public"
          disabled={busy}
          onClick={toggle}
          className={`relative shrink-0 w-12 h-7 rounded-full transition-colors disabled:opacity-50 ${
            enabled ? "bg-emerald-600" : "bg-slate-300"
          }`}
        >
          <span
            className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow transition-transform ${
              enabled ? "translate-x-5" : ""
            }`}
          />
        </button>
      </div>

      {enabled && url && (
        <div className="mt-4 flex flex-wrap gap-2">
          <input
            readOnly
            value={url}
            onFocus={(e) => e.currentTarget.select()}
            className="flex-1 min-w-60 border border-slate-300 rounded-lg px-3 py-2 text-sm bg-slate-50"
          />
          <button
            onClick={() => copy(url)}
            className="bg-slate-900 hover:bg-slate-800 text-white rounded-lg px-4 py-2 text-sm font-medium"
          >
            {copied ? "Copied ✓" : "Copy link"}
          </button>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="border border-slate-300 rounded-lg px-4 py-2 text-sm font-medium hover:bg-slate-50"
          >
            Open ↗
          </a>
        </div>
      )}
      {!enabled && <p className="mt-3 text-xs text-slate-400">Your portfolio is private right now.</p>}
    </div>
  );
}