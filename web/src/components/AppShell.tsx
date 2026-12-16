"use client";

import { useCallback, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, SquarePen } from "lucide-react";
import { Toaster } from "./Toaster";
import { Sidebar } from "./Sidebar";
import { newChat } from "@/lib/conversation";

const TITLES: Record<string, string> = {
  "/calendar": "Calendar",
  "/vault": "Vault",
  "/profile": "Personal info",
  "/settings": "Settings",
};

const roundButton =
  "flex size-11 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-ink shadow-[0_1px_6px_rgba(15,47,43,0.08)] hover:border-ink/30";

/** The sidebar beside every screen, laid out like the Claude app. */
export function AppShell({ children }: { children: ReactNode }) {
  const [drawer, setDrawer] = useState(false);
  const close = useCallback(() => setDrawer(false), []);
  const pathname = usePathname();
  // The /v2 copy of the app (README_AD.md) and v3 (README_v3.md) bring their own frames.
  if (pathname.startsWith("/v2") || pathname.startsWith("/v3")) return <>{children}</>;
  const section = Object.keys(TITLES).find((path) => pathname === path || pathname.startsWith(`${path}/`));
  const title = section ? TITLES[section] : "Chat";

  return (
    <div className="flex h-dvh overflow-hidden">
      <Sidebar open={drawer} onClose={close} />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Phones: round menu button, the screen's name, round new-chat button. */}
        <header className="flex h-[68px] shrink-0 items-center justify-between gap-3 px-3 lg:hidden">
          <button
            type="button"
            onClick={() => setDrawer(true)}
            aria-label="Open menu"
            aria-expanded={drawer}
            aria-controls="sidebar"
            className={roundButton}
          >
            <Menu size={21} strokeWidth={1.6} />
          </button>
          <p className="flex h-11 min-w-0 flex-col items-center justify-center rounded-full border border-line bg-surface px-5 leading-tight shadow-[0_1px_6px_rgba(15,47,43,0.08)]">
            <span className="truncate text-[15px] font-semibold">{title}</span>
            <span className="truncate text-[11px] text-muted">Dubai Welcome</span>
          </p>
          <Link href="/" onClick={newChat} aria-label="New chat" className={roundButton}>
            <SquarePen size={19} strokeWidth={1.6} />
          </Link>
        </header>

        <main className="flex min-h-0 flex-1 flex-col overflow-y-auto">{children}</main>
        <Toaster />
      </div>
    </div>
  );
}
