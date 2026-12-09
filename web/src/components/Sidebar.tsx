"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calendar, FolderClosed, House, MessageSquare, Moon, Sun } from "lucide-react";
import { Mark, MarkTile } from "./Mark";
import { RESIDENT } from "@/lib/data";

const NAV = [
  { href: "/", label: "Today", icon: House },
  { href: "/chat", label: "Chat", icon: MessageSquare },
  { href: "/calendar", label: "Calendar", icon: Calendar },
  { href: "/vault", label: "Vault", icon: FolderClosed },
] as const;

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

function toggleTheme() {
  const root = document.documentElement;
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  try {
    localStorage.setItem("dw-theme", next);
  } catch {}
}

/** Desktop: Dark Teal sidebar. Mobile: mark-only header plus a bottom tab bar. */
export function Sidebar() {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-[228px] shrink-0 flex-col bg-dark-teal px-[17px] pt-[34px] pb-[33px] text-side-text lg:flex dark:border-r dark:border-side-edge">
        <Link href="/" className="flex items-center gap-3 px-[9px]" aria-label="Dubai Welcome, Today">
          <MarkTile size={38} />
          <span className="text-[16px] font-bold">Dubai Welcome</span>
        </Link>

        <nav aria-label="Main" className="mt-[59px] flex flex-col gap-[11px]">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex h-[44px] items-center gap-[14px] rounded-[8px] px-4 text-[16px] transition-colors ${
                  active
                    ? "bg-honey font-semibold text-dark-teal"
                    : "text-side-muted hover:bg-white/5 hover:text-side-text"
                }`}
              >
                <Icon size={17} strokeWidth={1.65} />
                <span className="flex-1">{label}</span>
                {active && <span className="size-[6px] rounded-full bg-dark-teal" aria-hidden="true" />}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto">
          <div className="mx-2 border-t border-side-rule" />
          <button
            type="button"
            onClick={toggleTheme}
            className="flex w-full items-center gap-[14px] px-[17px] py-[17px] text-[14px] text-side-text hover:text-white"
          >
            <Moon size={17} strokeWidth={1.6} className="text-side-muted dark:hidden" />
            <Sun size={17} strokeWidth={1.6} className="hidden text-side-muted dark:block" />
            <span className="dark:hidden">Dark mode</span>
            <span className="hidden dark:inline">Light mode</span>
          </button>
          <div className="mx-2 border-t border-side-rule" />
          <div className="flex items-center gap-[10px] px-[10px] pt-5">
            <span className="flex size-9 items-center justify-center rounded-full bg-deep-teal text-[11px] font-semibold text-warm-white">
              {RESIDENT.initials}
            </span>
            <span className="leading-tight">
              <span className="block text-[14px] font-semibold">{RESIDENT.name}</span>
              <span className="block text-[12px] text-side-muted">{RESIDENT.status}</span>
            </span>
          </div>
        </div>
      </aside>

      {/* Mobile header: the mark alone (brand kit page 3) */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between bg-dark-teal px-4 text-side-text lg:hidden">
        <Link href="/" aria-label="Dubai Welcome, Today" className="text-honey">
          <Mark size={24} />
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Switch between light and dark mode"
            className="flex size-10 items-center justify-center rounded-full text-side-muted hover:text-white"
          >
            <Moon size={18} strokeWidth={1.6} className="dark:hidden" />
            <Sun size={18} strokeWidth={1.6} className="hidden dark:block" />
          </button>
          <span className="flex size-8 items-center justify-center rounded-full bg-deep-teal text-[11px] font-semibold text-warm-white">
            {RESIDENT.initials}
          </span>
        </div>
      </header>

      {/* Mobile tab bar */}
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 gap-1 bg-dark-teal px-2 pt-2 pb-[max(8px,env(safe-area-inset-bottom))] lg:hidden"
      >
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center gap-1 rounded-[8px] py-2 text-[12px] ${
                active ? "bg-honey font-semibold text-dark-teal" : "text-side-muted"
              }`}
            >
              <Icon size={18} strokeWidth={1.65} />
              {label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
