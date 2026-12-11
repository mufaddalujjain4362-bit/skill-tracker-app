"use client";

import { useState } from "react";
import {useRouter} from "next/navigation";
import {signIn} from "next-auth/react";
import Link from "next/link";

export default function SignupPage() {
    const router = useRouter();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError("");
        setLoading(true);

        const res = await fetch("/api/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, password }),
        });
        const data = await res.json();

        if (!res.ok) {
            setError(data.error || "Signup failed");
            setLoading(false);
            return;
        }

        // log the user in right after signup
        await signIn("credentials", { email, password, redirect: false });
        router.push("/dashboard");
    }

    return (
        <main className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
            <form onSubmit={handleSubmit} className="w-full max-w-sm bg-white p-6 rounded-xl shadow space-y-4">
                <h1 className="text-2xl font-bold">Create account</h1>
                {error && <p className="text-red-600 text-sm">{error}</p>}
                <input className="w-full border rounded p-2" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />
                <input className="w-full border rounded p-2" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                <input className="w-full border rounded p-2" type="password" placeholder="Password (min 6 chars)" value={password} onChange={(e) => setPassword(e.target.value)} required />
                <button disabled={loading} className="w-full bg-blue-600 text-white rounded p-2 disabled:opacity-50">
                    {loading ? "Creating..." : "Sign up"}
                </button>
                <p className="text-sm text-center">
                    Already have an account? <Link href="/login" className="text-blue-600">Log in</Link>
                </p>
            </form>
        </main>
    );
}

