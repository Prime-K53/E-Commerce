"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Lang } from "@/lib/i18n";

function persistLang(next: Lang) {
  document.cookie = `prime_lang=${next}; path=/; max-age=31536000; SameSite=Lax`;
}

/** Compact EN/NY language switch for mobile screens. */
export function LangToggle({ initialLang }: { initialLang: Lang }) {
  const router = useRouter();
  const [lang, setLang] = useState<Lang>(initialLang);

  const switchLang = (next: Lang) => {
    if (next === lang) return;
    persistLang(next);
    setLang(next);
    router.refresh();
  };

  return (
    <div
      className="inline-flex items-center rounded-lg border border-line bg-white p-0.5"
      role="group"
      aria-label="Language"
    >
      {(["en", "ny"] as const).map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => switchLang(code)}
          aria-label={code === "en" ? "Switch to English" : "Chichewa"}
          aria-pressed={lang === code}
          className={`min-h-8 min-w-10 rounded-md px-2.5 text-[11px] font-semibold transition-colors ${
            lang === code ? "bg-navy-900 text-white" : "text-ink-muted hover:text-navy-900"
          }`}
        >
          {code === "en" ? "EN" : "NY"}
        </button>
      ))}
    </div>
  );
}
