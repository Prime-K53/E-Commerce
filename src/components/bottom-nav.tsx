"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, Home, LayoutGrid, Truck, UserRound } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { t } from "@/lib/i18n";

type Item = {
  key: string;
  href: string;
  labelKey: string;
  Icon: typeof Home;
  active: (pathname: string) => boolean;
};

const ITEMS: Item[] = [
  {
    key: "home",
    href: "/",
    labelKey: "nav.home",
    Icon: Home,
    active: (p) => p === "/",
  },
  {
    key: "products",
    href: "/shop",
    labelKey: "nav.products",
    Icon: LayoutGrid,
    active: (p) => p === "/shop" || p.startsWith("/products") || p.startsWith("/categories"),
  },
  {
    key: "orders",
    href: "/account/orders",
    labelKey: "nav.orders",
    Icon: ClipboardList,
    active: (p) => p.startsWith("/account/orders") || p.startsWith("/order/"),
  },
  {
    key: "track",
    href: "/track",
    labelKey: "nav.trackShort",
    Icon: Truck,
    active: (p) => p === "/track",
  },
  {
    key: "account",
    href: "/account",
    labelKey: "nav.account",
    Icon: UserRound,
    active: (p) =>
      (p === "/account" || p.startsWith("/account/")) && !p.startsWith("/account/orders"),
  },
];

export function BottomNav({ lang }: { lang: Lang }) {
  const pathname = usePathname() || "/";

  return (
    <nav
      aria-label="App navigation"
      className="pp-bottom-nav no-print fixed inset-x-0 bottom-0 z-50 border-t border-line bg-white/97 shadow-[0_-2px_14px_rgba(16,42,67,0.08)] backdrop-blur lg:hidden"
    >
      <ul className="mx-auto flex h-16 max-w-lg items-stretch justify-around px-1">
        {ITEMS.map((item) => {
          const active = item.active(pathname);
          const Icon = item.Icon;
          return (
            <li key={item.key} className="flex min-w-0 flex-1">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`pp-press relative flex min-h-12 w-full flex-col items-center justify-center gap-0.5 rounded-lg px-1 ${
                  active ? "text-navy-900" : "text-ink-subtle hover:text-navy-900"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute top-1.5 h-8 w-12 rounded-full transition-colors ${
                    active ? "bg-verdigris-soft" : "bg-transparent"
                  }`}
                />
                <Icon
                  className={`relative h-[22px] w-[22px] ${active ? "text-verdigris" : ""}`}
                  strokeWidth={active ? 2.2 : 1.7}
                  aria-hidden="true"
                />
                <span
                  className={`relative truncate text-[10.5px] leading-tight ${
                    active ? "font-semibold" : "font-medium"
                  }`}
                >
                  {t(lang, item.labelKey)}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
