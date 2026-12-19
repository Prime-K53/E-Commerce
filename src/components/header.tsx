"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";
import { ShoppingBasket } from "lucide-react";
import { useCart } from "./cart-provider";
import { t, type Lang } from "@/lib/i18n";

function NavLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`relative rounded-lg px-2.5 py-2 text-sm font-medium transition ${
        active ? "text-navy-900" : "text-muted hover:text-navy-900"
      }`}
    >
      {children}
      {active && (
        <span className="absolute inset-x-2.5 -bottom-px h-0.5 rounded-full bg-accent-500" />
      )}
    </Link>
  );
}

function LangSelector({
  lang,
  switchLang,
}: {
  lang: Lang;
  switchLang: (next: Lang) => void;
}) {
  return (
    <div
      className="flex items-center rounded-full border border-line bg-white p-0.5 dark:border-navy-700 dark:bg-navy-900"
      role="group"
      aria-label="Language"
    >
      <button
        type="button"
        onClick={() => switchLang("en")}
        aria-label="Switch to English"
        aria-pressed={lang === "en"}
        className={`rounded-full px-2 py-1 text-[11px] font-semibold transition ${
          lang === "en"
            ? "bg-navy-900 text-white dark:bg-white dark:text-navy-900"
            : "text-muted hover:text-navy-900"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => switchLang("ny")}
        aria-label="Chichewa"
        aria-pressed={lang === "ny"}
        className={`rounded-full px-2 py-1 text-[11px] font-semibold transition ${
          lang === "ny"
            ? "bg-navy-900 text-white dark:bg-white dark:text-navy-900"
            : "text-muted hover:text-navy-900"
        }`}
      >
        NY
      </button>
    </div>
  );
}

export function Header() {
  const { count, ready } = useCart();
  const router = useRouter();
  const pathname = usePathname();
  const [lang, setLang] = useState<Lang>(() => {
    if (typeof document === "undefined") return "en";
    const match = document.cookie.match(/(?:^|;\s*)prime_lang=(en|ny)/);
    return (match?.[1] as Lang) ?? "en";
  });

  const switchLang = (next: Lang) => {
    if (next === lang) return;
    document.cookie = `prime_lang=${next}; path=/; max-age=31536000; SameSite=Lax`;
    setLang(next);
    router.refresh();
  };

  const onHome = pathname === "/";

  return (
    <header className="border-b border-line bg-white/95 shadow-sm backdrop-blur dark:border-navy-800 dark:bg-navy-900/95">
      <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-navy-900 text-sm font-bold tracking-tight text-white shadow-sm ring-1 ring-inset ring-white/10 transition-colors hover:bg-navy-800 dark:bg-white dark:text-navy-900 dark:ring-navy-900/10">
            PP
          </span>
          <span className="text-sm font-semibold tracking-tight text-navy-900 sm:text-base dark:text-white">
            Prime <span className="text-blue-600 dark:text-blue-400">Printing</span>
          </span>
        </Link>

        <div className="ml-auto hidden items-center gap-4 md:flex">
          <nav className="flex items-center gap-0.5" aria-label="Main">
            <NavLink href="/" active={onHome}>
              {t(lang, "nav.home")}
            </NavLink>
            <NavLink href="/shop" active={pathname === "/shop"}>
              {t(lang, "nav.shop")}
            </NavLink>
            <NavLink href="/categories" active={pathname === "/categories"}>
              {t(lang, "nav.categories")}
            </NavLink>
            <NavLink href="/printing-services" active={pathname === "/printing-services"}>
              {t(lang, "nav.printingServices")}
            </NavLink>
            <NavLink href="/custom-printing" active={pathname === "/custom-printing"}>
              {t(lang, "nav.customPrinting")}
            </NavLink>
            <NavLink href="/bulk-wholesale" active={pathname === "/bulk-wholesale"}>
              {t(lang, "nav.bulkWholesale")}
            </NavLink>
            <NavLink href="/request-quote" active={pathname === "/request-quote"}>
              {t(lang, "nav.requestQuote")}
            </NavLink>
            <NavLink href="/track" active={pathname === "/track"}>
              {t(lang, "nav.track")}
            </NavLink>
            <NavLink href="/account" active={pathname.startsWith("/account")}>
              {t(lang, "nav.myAccount")}
            </NavLink>
            <Link
              href="/cart"
              className={`inline-flex items-center gap-1.5 rounded-full bg-navy-900 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-navy-800 dark:bg-white dark:text-navy-900 dark:hover:bg-navy-100 ${
                pathname === "/cart" ? "ring-2 ring-accent-500/40" : ""
              }`}
            >
              <ShoppingBasket className="h-4 w-4" aria-hidden="true" />
              {t(lang, "nav.cart")}
              {ready && count > 0 && (
                <span className="ml-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-accent-500 px-1.5 text-[11px] font-bold text-navy-900">
                  {count}
                </span>
              )}
            </Link>
          </nav>
          <LangSelector lang={lang} switchLang={switchLang} />
        </div>

        <div className="ml-auto flex items-center gap-2 md:hidden">
          <Link
            href="/cart"
            className="inline-flex items-center gap-1.5 rounded-full bg-navy-900 px-3 py-1.5 text-sm font-semibold text-white shadow-sm transition hover:bg-navy-800 dark:bg-white dark:text-navy-900"
          >
            <ShoppingBasket className="h-4 w-4" aria-hidden="true" />
            {t(lang, "nav.cart")}
            {ready && count > 0 && (
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-accent-500 px-1.5 text-[11px] font-bold text-navy-900">
                {count}
              </span>
            )}
          </Link>
          <LangSelector lang={lang} switchLang={switchLang} />
        </div>
      </div>

      <nav
        className="flex gap-1 overflow-x-auto border-t border-line bg-white/95 px-3 py-2 md:hidden dark:border-navy-800 dark:bg-navy-900/95"
        aria-label="Main mobile"
      >
        <Link
          href="/"
          className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium transition ${
            onHome ? "bg-navy-50 text-navy-900 dark:bg-navy-800 dark:text-white" : "text-muted hover:text-navy-900"
          }`}
        >
          {t(lang, "nav.home")}
        </Link>
        <Link
          href="/#products"
          className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium transition ${
            onHome ? "bg-navy-50 text-navy-900 dark:bg-navy-800 dark:text-white" : "text-muted hover:text-navy-900"
          }`}
        >
          {t(lang, "nav.products")}
        </Link>
        <Link
          href="/track"
          className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium transition ${
            pathname === "/track"
              ? "bg-navy-50 text-navy-900 dark:bg-navy-800 dark:text-white"
              : "text-muted hover:text-navy-900"
          }`}
        >
          {t(lang, "nav.track")}
        </Link>
        <Link
          href="/account"
          className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium transition ${
            pathname.startsWith("/account")
              ? "bg-navy-50 text-navy-900 dark:bg-navy-800 dark:text-white"
              : "text-muted hover:text-navy-900"
          }`}
        >
          {t(lang, "nav.myAccount")}
        </Link>
      </nav>
    </header>
  );
}