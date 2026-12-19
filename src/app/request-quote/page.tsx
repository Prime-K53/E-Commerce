"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function RequestQuotePage() {
  const [job, setJob] = useState("");
  const [size, setSize] = useState("");
  const [material, setMaterial] = useState("");
  const [quantity, setQuantity] = useState("");
  const [colour, setColour] = useState("");
  const [finishing, setFinishing] = useState("");
  const [message, setMessage] = useState("");
  const [files, setFiles] = useState<FileList | null>(null);
  const [attachmentIds, setAttachmentIds] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function uploadFiles() {
    if (!files || files.length === 0) return [];
    setUploading(true);
    const ids: string[] = [];
    try {
      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append("file", file);
        const response = await fetch("/api/files", { method: "POST", body: formData });
        if (!response.ok) continue;
        const data = (await response.json().catch(() => null)) as { id?: string } | null;
        if (data?.id) ids.push(data.id);
      }
    } catch {
      // keep going with what uploaded
    } finally {
      setUploading(false);
    }
    return ids;
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setSuccess("");
    const ids = await uploadFiles();
    setAttachmentIds(ids);
    const payload = {
      specs: { job: job || null, size: size || null, material: material || null, colour: colour || null, finishing: finishing || null },
      quantities: { quantity: quantity || null },
      message,
      attachmentIds: ids,
    };
    try {
      const response = await fetch("/api/quotations", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { error?: string } | null;
        setError(data?.error ?? "Could not submit your quotation request.");
        return;
      }
      setSuccess("Your quotation request has been submitted. We will respond shortly.");
      setJob("");
      setSize("");
      setMaterial("");
      setQuantity("");
      setColour("");
      setFinishing("");
      setMessage("");
      setFiles(null);
      setAttachmentIds([]);
    } catch {
      setError("Could not reach the service. Please try again.");
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="rounded-xl border border-line bg-white p-6 shadow-sm sm:p-8 dark:border-navy-800 dark:bg-navy-900">
        <span className="mb-3 block h-1 w-10 bg-ochre-400" />
        <h1 className="font-display text-[26px] font-semibold leading-tight tracking-tight text-navy-900 dark:text-white">
          Request a quote
        </h1>
        <p className="mt-2 text-sm text-muted dark:text-navy-100/70">
          Describe your printing job — banners, business cards, branded materials or special work — and we will prepare a quotation.
        </p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-medium text-navy-900 dark:text-white">Describe the job</label>
              <input className="mt-1 w-full rounded-sm border border-line bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-verdigris focus:ring-4 focus:ring-verdigris/10 dark:border-navy-700 dark:bg-navy-950 dark:text-navy-100" value={job} onChange={(e) => setJob(e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium text-navy-900 dark:text-white">Size</label>
              <input className="mt-1 w-full rounded-sm border border-line bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-verdigris focus:ring-4 focus:ring-verdigris/10 dark:border-navy-700 dark:bg-navy-950 dark:text-navy-100" value={size} onChange={(e) => setSize(e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium text-navy-900 dark:text-white">Material</label>
              <input className="mt-1 w-full rounded-sm border border-line bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-verdigris focus:ring-4 focus:ring-verdigris/10 dark:border-navy-700 dark:bg-navy-950 dark:text-navy-100" value={material} onChange={(e) => setMaterial(e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium text-navy-900 dark:text-white">Quantity</label>
              <input className="mt-1 w-full rounded-sm border border-line bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-verdigris focus:ring-4 focus:ring-verdigris/10 dark:border-navy-700 dark:bg-navy-950 dark:text-navy-100" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium text-navy-900 dark:text-white">Colour / printing specification</label>
              <input className="mt-1 w-full rounded-sm border border-line bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-verdigris focus:ring-4 focus:ring-verdigris/10 dark:border-navy-700 dark:bg-navy-950 dark:text-navy-100" value={colour} onChange={(e) => setColour(e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium text-navy-900 dark:text-white">Finishing options</label>
              <input className="mt-1 w-full rounded-sm border border-line bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-verdigris focus:ring-4 focus:ring-verdigris/10 dark:border-navy-700 dark:bg-navy-950 dark:text-navy-100" value={finishing} onChange={(e) => setFinishing(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-navy-900 dark:text-white">Artwork or supporting documents</label>
            <input type="file" multiple className="mt-1 w-full rounded-sm border border-line bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-verdigris focus:ring-4 focus:ring-verdigris/10 dark:border-navy-700 dark:bg-navy-950 dark:text-navy-100" onChange={(e) => setFiles(e.target.files)} />
            <p className="mt-1 text-xs text-muted dark:text-navy-100/70">PDF, DOC, DOCX, JPG, PNG. Max 50MB per file.</p>
          </div>
          <div>
            <label className="text-sm font-medium text-navy-900 dark:text-white">Notes</label>
            <textarea rows={3} className="mt-1 w-full rounded-sm border border-line bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-verdigris focus:ring-4 focus:ring-verdigris/10 dark:border-navy-700 dark:bg-navy-950 dark:text-navy-100" value={message} onChange={(e) => setMessage(e.target.value)} />
          </div>
          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
          {success && <p className="text-sm text-green-600 dark:text-green-400">{success}</p>}
          <button type="submit" disabled={uploading} className="inline-flex items-center gap-2 rounded-sm bg-navy-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-navy-800 disabled:opacity-50 dark:bg-white dark:text-navy-900 dark:hover:bg-navy-100">
            Submit quotation request {uploading ? "…" : <ArrowRight className="h-4 w-4" />}
          </button>
          <p className="text-xs text-muted dark:text-navy-100/70">
            Signed in? Your quotation will appear in your account. <Link href="/account/login" className="text-blue-600 hover:text-blue-700 dark:text-blue-400">Sign in</Link> or <Link href="/account/register" className="text-blue-600 hover:text-blue-700 dark:text-blue-400">register</Link> to track it.
          </p>
        </form>
      </div>
    </div>
  );
}
