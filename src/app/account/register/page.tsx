"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";

type Mode = "individual" | "business";

export default function RegisterPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("individual");
  const [form, setForm] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState("");

  function update(field: string, value: string) {
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ type: mode, ...form }),
      });
      const data = (await response.json().catch(() => null)) ?? {};
      if (!response.ok) {
        setError(data.error ?? "Registration failed.");
        return;
      }
      if (mode === "business") {
        setSuccess("Your business registration has been submitted for verification.");
      } else {
        router.push("/account/login");
        router.refresh();
      }
    } catch {
      setError("Could not reach the service. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-xl px-4 py-12">
      <div className="rounded-2xl border border-line bg-card p-8 shadow-sm dark:border-navy-800 dark:bg-navy-900">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setMode("individual")}
            className={`rounded-sm px-4 py-2 text-sm font-semibold ${mode === "individual" ? "bg-navy-900 text-white" : "text-muted hover:text-navy-900 dark:text-navy-100/70 dark:hover:text-white"}`}
          >
            Individual
          </button>
          <button
            type="button"
            onClick={() => setMode("business")}
            className={`rounded-sm px-4 py-2 text-sm font-semibold ${mode === "business" ? "bg-navy-900 text-white" : "text-muted hover:text-navy-900 dark:text-navy-100/70 dark:hover:text-white"}`}
          >
            Business
          </button>
        </div>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-navy-900 dark:text-white">
          {mode === "business" ? "Register your business" : "Create your account"}
        </h1>
        <form onSubmit={submit} className="mt-6 space-y-4">
          {mode === "individual" ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-medium text-navy-900 dark:text-white">First name</label>
                  <input required className="mt-1 w-full rounded-xl border border-line bg-transparent px-4 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-navy-700" value={form.firstName ?? ""} onChange={(e) => update("firstName", e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium text-navy-900 dark:text-white">Last name</label>
                  <input required className="mt-1 w-full rounded-xl border border-line bg-transparent px-4 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-navy-700" value={form.lastName ?? ""} onChange={(e) => update("lastName", e.target.value)} />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-navy-900 dark:text-white">Email</label>
                <input type="email" required className="mt-1 w-full rounded-xl border border-line bg-transparent px-4 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-navy-700" value={form.email ?? ""} onChange={(e) => update("email", e.target.value)} />
              </div>
              <div>
                <label className="text-sm font-medium text-navy-900 dark:text-white">Phone (optional)</label>
                <input className="mt-1 w-full rounded-xl border border-line bg-transparent px-4 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-navy-700" value={form.phone ?? ""} onChange={(e) => update("phone", e.target.value)} />
              </div>
              <div>
                <label className="text-sm font-medium text-navy-900 dark:text-white">Password</label>
                <input type="password" required minLength={8} className="mt-1 w-full rounded-xl border border-line bg-transparent px-4 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-navy-700" value={form.password ?? ""} onChange={(e) => update("password", e.target.value)} />
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="text-sm font-medium text-navy-900 dark:text-white">Registered business or institution name</label>
                <input required className="mt-1 w-full rounded-xl border border-line bg-transparent px-4 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-navy-700" value={form.registeredName ?? ""} onChange={(e) => update("registeredName", e.target.value)} />
              </div>
              <div>
                <label className="text-sm font-medium text-navy-900 dark:text-white">Business category</label>
                <select required className="mt-1 w-full rounded-xl border border-line bg-transparent px-4 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-navy-700" value={form.businessCategory ?? ""} onChange={(e) => update("businessCategory", e.target.value)}>
                  <option value="">Choose</option>
                  <option value="school">School</option>
                  <option value="company">Company / office</option>
                  <option value="bookshop">Bookshop / stationery retailer</option>
                  <option value="government">Government institution</option>
                  <option value="ngo">NGO</option>
                  <option value="reseller">Reseller</option>
                  <option value="distributor">Distributor</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-navy-900 dark:text-white">Contact person</label>
                <input required className="mt-1 w-full rounded-xl border border-line bg-transparent px-4 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-navy-700" value={form.contactPerson ?? ""} onChange={(e) => update("contactPerson", e.target.value)} />
              </div>
              <div>
                <label className="text-sm font-medium text-navy-900 dark:text-white">Email</label>
                <input type="email" required className="mt-1 w-full rounded-xl border border-line bg-transparent px-4 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-navy-700" value={form.email ?? ""} onChange={(e) => update("email", e.target.value)} />
              </div>
              <div>
                <label className="text-sm font-medium text-navy-900 dark:text-white">Telephone</label>
                <input required className="mt-1 w-full rounded-xl border border-line bg-transparent px-4 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-navy-700" value={form.telephone ?? ""} onChange={(e) => update("telephone", e.target.value)} />
              </div>
              <div>
                <label className="text-sm font-medium text-navy-900 dark:text-white">Physical address</label>
                <input required className="mt-1 w-full rounded-xl border border-line bg-transparent px-4 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-navy-700" value={form.physicalAddress ?? ""} onChange={(e) => update("physicalAddress", e.target.value)} />
              </div>
              <div>
                <label className="text-sm font-medium text-navy-900 dark:text-white">Billing address (optional)</label>
                <input className="mt-1 w-full rounded-xl border border-line bg-transparent px-4 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-navy-700" value={form.billingAddress ?? ""} onChange={(e) => update("billingAddress", e.target.value)} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-medium text-navy-900 dark:text-white">Tax / registration number (optional)</label>
                  <input className="mt-1 w-full rounded-xl border border-line bg-transparent px-4 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-navy-700" value={form.taxNumber ?? ""} onChange={(e) => update("taxNumber", e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium text-navy-900 dark:text-white">Registration number (optional)</label>
                  <input className="mt-1 w-full rounded-xl border border-line bg-transparent px-4 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-navy-700" value={form.registrationNumber ?? ""} onChange={(e) => update("registrationNumber", e.target.value)} />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-navy-900 dark:text-white">Branch information (optional)</label>
                <input className="mt-1 w-full rounded-xl border border-line bg-transparent px-4 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-navy-700" value={form.branchInfo ?? ""} onChange={(e) => update("branchInfo", e.target.value)} />
              </div>
              <div>
                <label className="text-sm font-medium text-navy-900 dark:text-white">Password</label>
                <input type="password" required minLength={8} className="mt-1 w-full rounded-xl border border-line bg-transparent px-4 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-navy-700" value={form.password ?? ""} onChange={(e) => update("password", e.target.value)} />
              </div>
            </>
          )}
          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
          {success && <p className="text-sm text-green-600 dark:text-green-400">{success}</p>}
          <button type="submit" disabled={busy} className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-navy-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-navy-800 disabled:opacity-50 dark:bg-white dark:text-navy-900 dark:hover:bg-navy-100">
            {mode === "business" ? "Submit for verification" : "Create account"} <ArrowRight className="h-4 w-4" />
          </button>
          <p className="text-xs text-muted dark:text-navy-100/70">
            Business registrations require verification before business pricing and credit facilities are activated.
          </p>
        </form>
        <p className="mt-4 text-sm">
          Already registered? <Link href="/account/login" className="text-blue-600 hover:text-blue-700 dark:text-blue-400">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
