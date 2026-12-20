import Link from "next/link";
import type { Metadata } from "next";
import { CloudOff } from "lucide-react";

export const metadata: Metadata = {
  title: "Offline | Prime Printing",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <div className="pp-screen mx-auto flex min-h-[60vh] w-full max-w-md flex-col items-center justify-center px-6 py-12 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-full bg-verdigris-soft text-verdigris">
        <CloudOff className="h-6 w-6" aria-hidden="true" />
      </span>
      <h1 className="mt-4 font-display text-[22px] font-semibold text-navy-900">You are offline</h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">
        Prime Printing needs an internet connection to load products, prices and orders. Check your
        connection and try again. Checkout and order tracking are not available offline.
      </p>
      <Link href="/" className="pp-btn-primary mt-6 w-full">
        Try again
      </Link>
    </div>
  );
}
