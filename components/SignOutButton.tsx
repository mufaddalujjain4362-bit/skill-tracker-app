"use client";

import { signOut } from "next-auth/react";

export default function SignOutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/login" })}
      className="bg-gray-800 text-white rounded px-4 py-2"
    >
      Log out
    </button>
  );
}