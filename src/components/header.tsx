"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLayoutEffect, useRef, useState } from "react";
import { Search, ShoppingBag, User } from "lucide-react";
import { useCart } from "./cart-provider";
import { t, type Lang } from "@/lib/i18n";

type NavItem = {
  label: string;
  href: string;
  active: (pathname: string) => boolean;
};

const PRIMARY_NAV: NavItem[] = [
  { label: "nav.home", href: "/", active: (p) => p === "/" },
  { label: "nav.shop", href: "/shop", active: (p) => p === "/shop" },
  { label: "nav.categories", href: "/categories", active: (p) => p === "/categories" },
  {
    label: "nav.printingServices",
    href: "/printing-services",
    active: (p) => p === "/printing-services",
  },
  {
    label: "nav.customPrinting",
    href: "/custom-printing",
    active: (p) => p === "/custom-printing",
  },
  {
    label: "nav.bulkWholesale",
    href: "/bulk-wholesale",
    active: (p) => p === "/bulk-wholesale",
  },
];

const UTILITY_NAV: NavItem[] = [
  { label: "nav.requestQuote", href: "/request-quote", active: (p) => p === "/request-quote" },
  { label: "nav.track", href: "/track", active: (p) => p === "/track" },
];

function LangSelector({
  lang,
  switchLang,
  className = "",
}: {
  lang: Lang;
  switchLang: (next: Lang) => void;
  className?: string;
}) {
  return (
    <div
      className={`flex items-center rounded-sm border border-line bg-white p-0.5 dark:border-navy-700 dark:bg-navy-900 ${className}`}
      role="group"
      aria-label="Language"
    >
      <button
        type="button"
        onClick={() => switchLang("en")}
        aria-label="Switch to English"
        aria-pressed={lang === "en"}
        className={`rounded-sm px-2 py-1 text-[11px] font-semibold transition ${
          lang === "en"
            ? "bg-navy-900 text-white dark:bg-white dark:text-navy-900"
            : "text-ink-muted hover:text-navy-900 dark:text-navy-100/70"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => switchLang("ny")}
        aria-label="Chichewa"
        aria-pressed={lang === "ny"}
        className={`rounded-sm px-2 py-1 text-[11px] font-semibold transition ${
          lang === "ny"
            ? "bg-navy-900 text-white dark:bg-white dark:text-navy-900"
            : "text-ink-muted hover:text-navy-900 dark:text-navy-100/70"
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
  const [indicator, setIndicator] = useState({ left: 0, width: 0, visible: false });

  const switchLang = (next: Lang) => {
    if (next === lang) return;
    document.cookie = `prime_lang=${next}; path=/; max-age=31536000; SameSite=Lax`;
    setLang(next);
    router.refresh();
  };

  const navRef = useRef<HTMLElement>(null);
  const linkRefs = useRef<Partial<Record<string, HTMLAnchorElement | null>>>({});

  const activePrimary = PRIMARY_NAV.find((item) => item.active(pathname));
  const activeHref = activePrimary?.href ?? "";

  useLayoutEffect(() => {
    const measure = () => {
      const container = navRef.current;
      const activeEl = activeHref ? linkRefs.current[activeHref] : null;
      if (!container || !activeEl) {
        setIndicator((prev) => ({ ...prev, visible: false }));
        return;
      }
      const cRect = container.getBoundingClientRect();
      const aRect = activeEl.getBoundingClientRect();
      setIndicator({
        left: aRect.left - cRect.left,
        width: aRect.width,
        visible: true,
      });
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (navRef.current) ro.observe(navRef.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [activeHref, pathname, lang]);

  const linkClass = (active: boolean) =>
    `relative inline-flex h-full items-center whitespace-nowrap text-[13px] font-medium transition-colors duration-150 ${
      active ? "text-navy-900 dark:text-white" : "text-ink-muted hover:text-navy-900 dark:text-navy-100/70"
    }`;

  const renderLink = (item: NavItem) => {
    const active = item.active(pathname);
    return (
      <Link
        key={item.href}
        href={item.href}
        ref={(el) => {
          linkRefs.current[item.href] = el;
        }}
        aria-current={active ? "page" : undefined}
        className={linkClass(active)}
      >
        {t(lang, item.label)}
      </Link>
    );
  };

  const isCart = pathname === "/cart";

  return (
    <>
      {/* Mobile app header: compact, sticky, safe-area aware. */}
      <header className="pp-safe-header no-print sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur lg:hidden">
        <div className="pp-safe-x flex h-14 items-center justify-between gap-3">
          <Link
            href="/"
            aria-label="Prime Printing home"
            className="flex min-w-0 items-center gap-2"
          >
            <span
              aria-hidden="true"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-navy-900 font-display text-[13px] font-bold text-white"
            >
              PP
            </span>
            <span className="min-w-0">
              <span className="block truncate font-display text-[17px] font-semibold leading-none tracking-tight text-navy-900">
                Prime Printing
              </span>
              <span className="mt-0.5 block text-[9.5px] font-medium uppercase tracking-[0.12em] text-ink-subtle">
                Quality • Reliable • Affordable
              </span>
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-1">
            <Link
              href="/shop?focus=search"
              aria-label="Search products"
              className="pp-press grid h-11 w-11 place-items-center rounded-lg text-navy-900 hover:bg-surface-muted"
            >
              <Search className="h-[21px] w-[21px]" strokeWidth={1.9} aria-hidden="true" />
            </Link>
            <Link
              href="/cart"
              aria-label={ready && count > 0 ? `Basket, ${count} items` : "Basket"}
              aria-current={isCart ? "page" : undefined}
              className={`pp-press relative grid h-11 w-11 place-items-center rounded-lg text-navy-900 hover:bg-surface-muted ${
                isCart ? "bg-verdigris-soft text-verdigris" : ""
              }`}
            >
              <ShoppingBag className="h-[21px] w-[21px]" strokeWidth={1.9} aria-hidden="true" />
              {ready && count > 0 && (
                <span className="absolute right-1 top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-verdigris px-1 font-mono text-[10px] font-semibold tabular-nums text-white">
                  {count > 99 ? "99+" : count}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      {/* Desktop website header. */}
      <div className="no-print hidden border-b border-line bg-surface-muted lg:block">
        <div className="mx-auto flex h-7 max-w-6xl items-center justify-between gap-6 px-4 text-[11.5px] text-ink-muted sm:px-6">
          <span className="truncate">
            Free delivery in Dedza · Mon – Sat, 07:30 – 17:30
          </span>
          <div className="flex items-center gap-4 shrink-0">
            <div className="flex items-center gap-3">
              {UTILITY_NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`whitespace-nowrap transition-colors hover:text-navy-900 ${
                    item.active(pathname) ? "font-semibold text-navy-900" : "pp-underline-hover"
                  }`}
                >
                  {t(lang, item.label)}
                </Link>
              ))}
            </div>
            <span aria-hidden="true" className="text-line-strong">
              |
            </span>
            <LangSelector lang={lang} switchLang={switchLang} />
          </div>
        </div>
      </div>

      <header className="no-print sticky top-0 z-40 hidden border-b border-line bg-white/95 shadow-sm backdrop-blur lg:block dark:border-navy-800 dark:bg-navy-900/95">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            href="/"
            className="shrink-0 font-display text-[20px] font-semibold tracking-tight text-navy-900 transition-opacity hover:opacity-80 dark:text-white"
          >
            Prime Printing
          </Link>

          <nav
            ref={navRef}
            aria-label="Primary"
            className="relative hidden h-full items-center gap-5 xl:gap-6 lg:flex"
          >
            {PRIMARY_NAV.map((item) => renderLink(item))}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-0 h-[2px] bg-navy-900 transition-[transform,width,opacity] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] dark:bg-white"
              style={{
                width: `${indicator.width}px`,
                transform: `translate3d(${indicator.left}px, 0, 0)`,
                opacity: indicator.visible ? 1 : 0,
              }}
            />
          </nav>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <Link
              href="/account"
              aria-current={pathname.startsWith("/account") ? "page" : undefined}
              className={`hidden items-center gap-1.5 rounded-sm px-2.5 py-2 text-[13px] font-medium transition-colors sm:inline-flex ${
                pathname.startsWith("/account")
                  ? "text-navy-900 underline underline-offset-4 dark:text-white"
                  : "text-ink-muted hover:text-navy-900 dark:text-navy-100/70"
              }`}
            >
              <User className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
              {t(lang, "nav.myAccount")}
            </Link>

            <Link
              href="/cart"
              className={`inline-flex items-center gap-2 rounded-sm bg-navy-900 px-3.5 py-2 text-[13px] font-medium text-white transition-colors hover:bg-navy-800 dark:bg-white dark:text-navy-900 dark:hover:bg-navy-100 ${
                pathname === "/cart" ? "ring-1 ring-inset ring-accent-500/60" : ""
              }`}
            >
              <ShoppingBag className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
              <span className="hidden sm:inline">{t(lang, "nav.cart")}</span>
              {ready && count > 0 && (
                <span className="grid h-5 min-w-5 place-items-center rounded-full bg-white/15 px-1.5 font-mono text-[11px] tabular-nums text-white dark:bg-navy-900/10 dark:text-navy-900">
                  {count}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}
