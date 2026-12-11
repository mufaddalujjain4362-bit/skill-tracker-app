"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";

export default function DeleteAccountButton() {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleDelete(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/account", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error || "Could not delete account");
      setLoading(false);
      return;
    }

    // clear the login cookie and go to signup
    await signOut({ callbackUrl: "/signup" });
  }

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="text-red-600 text-sm underline">
        Delete my account
      </button>
    );
  }

  return (
    <form onSubmit={handleDelete} className="border border-red-300 bg-red-50 rounded-lg p-4 max-w-sm space-y-3">
      <p className="text-sm font-semibold text-red-700">
        This permanently deletes your account, skills, tasks and evidence. It cannot be undone.
      </p>
      <input
        type="password"
        placeholder="Enter your password to confirm"
        className="w-full border rounded p-2"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <div className="flex gap-2">
        <button disabled={loading} className="bg-red-600 text-white rounded px-4 py-2 disabled:opacity-50">
          {loading ? "Deleting..." : "Delete permanently"}
        </button>
        <button type="button" onClick={() => { setOpen(false); setPassword(""); setError(""); }} className="border rounded px-4 py-2">
          Cancel
        </button>
      </div>
    </form>
  );
}