"use client";

import { useRef, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  House,
  Info,
  Mail,
  Menu,
  MessageCircle,
  Moon,
  Route,
  Settings,
  ShieldExclamationPoint,
  Sun,
  Sunrise,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { AppIcon } from "@/components/AppIcon";
import { setThemeChoice } from "@/lib/theme";
import { ARRIVAL, FAMILY, TODAY } from "./data_AD";
import { daysBetween, long } from "./dates_AD";
import { useV2State } from "./store_AD";

const NAV: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/v2", label: "Today", icon: Sunrise },
  { href: "/v2/plan", label: "Move plan", icon: Route },
  { href: "/v2/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/v2/letters", label: "Letters", icon: Mail },
  { href: "/v2/home-and-school", label: "Home and school", icon: House },
  { href: "/v2/scam-check", label: "Scam check", icon: ShieldExclamationPoint },
  { href: "/v2/groups", label: "Groups and events", icon: Users },
  { href: "/v2/chat", label: "Chat", icon: MessageCircle },
];

function isCurrent(pathname: string, href: string) {
  if (href === "/v2") return pathname === "/v2";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function toggleTheme() {
  const dark = document.documentElement.dataset.theme === "dark";
  setThemeChoice(dark ? "light" : "dark");
}

function RailContent({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  const { forgotten } = useV2State();
  return (
    <>
      <Link href="/v2" className="v2-brand" onClick={onNavigate}>
        <AppIcon size={30} />
        Dubai Welcome
      </Link>

      <nav aria-label="Pages" className="v2-nav">
        {NAV.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} aria-current={isCurrent(pathname, href) ? "page" : undefined} onClick={onNavigate}>
            <Icon size={18} strokeWidth={1.8} aria-hidden />
            {label}
          </Link>
        ))}
      </nav>

      {!forgotten && (
        <nav aria-label="The family" className="v2-nav">
          <Link
            href="/v2/family"
            className="v2-rail-label"
            aria-current={pathname === "/v2/family" ? "page" : undefined}
            onClick={onNavigate}
          >
            The family
          </Link>
          {FAMILY.map((p) => (
            <Link key={p.id} href={`/v2/family#${p.id}`} onClick={onNavigate}>
              <span className="v2-initial" aria-hidden>
                {p.initial}
              </span>
              {p.label}
            </Link>
          ))}
        </nav>
      )}

      <div className="v2-rail-foot">
        <nav aria-label="Settings" className="v2-nav">
          <Link
            href="/v2/settings"
            aria-current={isCurrent(pathname, "/v2/settings") ? "page" : undefined}
            onClick={onNavigate}
          >
            <Settings size={18} strokeWidth={1.8} aria-hidden />
            Settings
          </Link>
        </nav>
        <button type="button" onClick={toggleTheme}>
          <Moon size={18} strokeWidth={1.8} aria-hidden className="dark:hidden" />
          <Sun size={18} strokeWidth={1.8} aria-hidden className="hidden dark:block" />
          <span className="dark:hidden">Dark mode</span>
          <span className="hidden dark:inline">Light mode</span>
        </button>
      </div>
    </>
  );
}

/** The /v2 frame: a Dark Teal rail beside every page, a sheet on phones. */
export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const sheet = useRef<HTMLDialogElement>(null);
  const { forgotten } = useV2State();
  const close = () => sheet.current?.close();
  const days = daysBetween(TODAY, ARRIVAL);

  return (
    <div className="v2-shell">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-honey px-4 py-2 font-bold text-dark-teal focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Skip to the page
      </a>

      <aside className="v2-rail v2-rail-fixed" aria-label="Dubai Welcome">
        <RailContent pathname={pathname} />
      </aside>

      <header className="v2-topbar">
        <button type="button" className="v2-iconbtn" aria-label="Open the menu" onClick={() => sheet.current?.showModal()}>
          <Menu size={22} strokeWidth={1.8} aria-hidden />
        </button>
        <Link href="/v2" className="flex items-center gap-2.5 text-[15.5px] font-extrabold text-warm-white">
          <AppIcon size={26} className="rounded-md" />
          Dubai Welcome
        </Link>
      </header>

      <dialog
        ref={sheet}
        className="v2-sheet"
        aria-label="Menu"
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        <div className="v2-rail">
          <button type="button" className="v2-iconbtn mb-1 self-end" aria-label="Close the menu" onClick={close}>
            <X size={22} strokeWidth={1.8} aria-hidden />
          </button>
          <RailContent pathname={pathname} onNavigate={close} />
        </div>
      </dialog>

      <div className="min-w-0">
        <div className="v2-strip">
          <strong>{long(TODAY)}</strong>
          {!forgotten && (
            <>
              <span>Cape Town to Dubai</span>
              <span>
                Lands <strong>{long(ARRIVAL)}</strong>, in{" "}
                <strong>{days}</strong> days
              </span>
            </>
          )}
          <span className="v2-demo">
            <Info size={13} strokeWidth={2.2} aria-hidden />
            Demo family, made-up data
          </span>
        </div>
        <main id="main" className="v2-main">
          {children}
        </main>
      </div>
    </div>
  );
}
