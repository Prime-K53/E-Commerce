"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";

export default function CustomerLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) ?? {};
        setError(data.error ?? "Sign in failed.");
        return;
      }
      router.push("/account");
      router.refresh();
    } catch {
      setError("Could not reach the service. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md px-4 py-12">
      <div className="rounded-2xl border border-line bg-card p-8 shadow-sm dark:border-navy-800 dark:bg-navy-900">
        <h1 className="text-2xl font-semibold tracking-tight text-navy-900 dark:text-white">Sign in</h1>
        <p className="mt-1 text-sm text-muted dark:text-navy-100/70">Your Prime Printing customer account.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="text-sm font-medium text-navy-900 dark:text-white">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              className="mt-1 w-full rounded-xl border border-line bg-transparent px-4 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-navy-700"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          <div>
            <label htmlFor="password" className="text-sm font-medium text-navy-900 dark:text-white">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              className="mt-1 w-full rounded-xl border border-line bg-transparent px-4 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-navy-700"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>
          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-navy-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-navy-800 disabled:opacity-50 dark:bg-white dark:text-navy-900 dark:hover:bg-navy-100"
          >
            Sign in <ArrowRight className="h-4 w-4" />
          </button>
        </form>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <Link href="/account/forgot-password" className="text-blue-600 hover:text-blue-700 dark:text-blue-400">
            Forgot password?
          </Link>
          <Link href="/account/register" className="text-blue-600 hover:text-blue-700 dark:text-blue-400">
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
}
