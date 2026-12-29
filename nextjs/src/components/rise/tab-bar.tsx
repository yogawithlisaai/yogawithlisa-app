"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const icon = {
  width: 22,
  height: 22,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

/** Never list a tab that has no page behind it. */
const TABS = [
  {
    href: "/dashboard",
    label: "Home",
    icon: (
      <svg {...icon}>
        <path d="M4 11L12 4L20 11V20H14V14H10V20H4Z" />
      </svg>
    ),
  },
  {
    href: "/library",
    label: "Classes",
    icon: (
      <svg {...icon}>
        <circle cx="12" cy="4.5" r="2.2" fill="currentColor" stroke="none" />
        <path d="M12 8V14M12 10L6.5 13.5M12 10L17.5 13.5M4.5 19Q12 14.5 19.5 19" />
      </svg>
    ),
  },
  {
    href: "/retreats",
    label: "Retreats",
    icon: (
      <svg {...icon} fill="currentColor" stroke="none">
        <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.500z" />
      </svg>
    ),
  },
  {
    href: "/community",
    label: "Community",
    icon: (
      <svg {...icon}>
        <circle cx="9" cy="9" r="3.5" />
        <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M17 13c2.5 0 4.5 2 4.5 4.5" />
        <circle cx="17" cy="8" r="2.5" />
      </svg>
    ),
  },
  {
    href: "/profile",
    label: "Profile",
    icon: (
      <svg {...icon}>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </svg>
    ),
  },
];

export function TabBar() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t bg-white px-2 pt-2 sm:hidden"
      style={{ borderColor: "var(--hairline)", paddingBottom: "calc(0.6rem + env(safe-area-inset-bottom))" }}
    >
      {TABS.map((tab) => {
        const active = pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className="flex min-h-[44px] min-w-[62px] flex-col items-center justify-center gap-1 text-[11px]"
            style={{ color: active ? "var(--burgundy)" : "var(--muted)", fontWeight: active ? 500 : 400 }}
          >
            {tab.icon}
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
