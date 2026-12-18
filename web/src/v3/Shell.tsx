"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarDays,
  ChevronDown,
  House,
  ListChecks,
  Mail,
  LogOut,
  Menu,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Plus,
  Settings,
  ShieldExclamationPoint,
  Sunrise,
  Trash2,
  Users,
  UsersRound,
  X,
  type LucideIcon,
} from "lucide-react";
import { AppIcon } from "@/components/AppIcon";
import { Toaster } from "@/components/Toaster";
import { useMenu } from "@/components/useMenu";
import { showToast } from "@/lib/toast";
import { MAIN, deleteThread, newThread, openThread, renameThread, useChats } from "./chats";
import { FAMILY } from "./data";
import { Help } from "./Help";
import { setLoggedOut, useV3State } from "./store";

const NADIA = FAMILY.find((p) => p.id === "nadia")!;

const CHAT = "/v3/chat";

const NAV: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/v3/today", label: "Today", icon: Sunrise },
  { href: CHAT, label: "Chat", icon: MessageCircle },
  { href: "/v3/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/v3/plan", label: "Move plan", icon: ListChecks },
  { href: "/v3/letters", label: "Letters", icon: Mail },
  { href: "/v3/home-and-school", label: "Home and school", icon: House },
  { href: "/v3/groups", label: "Groups and events", icon: Users },
  { href: "/v3/scam-check", label: "Scam check", icon: ShieldExclamationPoint },
];

function isCurrent(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function RailContent({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  const router = useRouter();
  const chats = useChats();
  const listId = useId();
  const [showChats, setShowChats] = useState(false);
  const go = (id: string | "new") => {
    if (id === "new") newThread();
    else openThread(id);
    onNavigate?.();
    if (pathname !== CHAT) router.push(CHAT);
    // A new chat is ready to type in. Focused here, in the tap itself, so a phone shows
    // its keyboard; the chat page focuses the box too when it opens from another page.
    else if (id === "new") document.getElementById("ask")?.focus();
  };

  return (
    <>
      <div className="v3-rail-scroll">
      <Link href="/v3/today" className="v3-brand" onClick={onNavigate}>
        <AppIcon size={30} />
        Dubai Welcome
      </Link>

      <nav aria-label="Pages" className="v3-nav">
        {NAV.map(({ href, label, icon: Icon }) => {
          const current = isCurrent(pathname, href) && (href !== CHAT || chats.open === MAIN);
          const link = (
            <Link
              key={href}
              href={href}
              aria-current={current ? "page" : undefined}
              onClick={() => {
                if (href === CHAT) openThread(MAIN);
                onNavigate?.();
              }}
            >
              <Icon size={18} strokeWidth={1.8} aria-hidden />
              {label}
            </Link>
          );
          if (href !== CHAT) return link;
          // Chat: the one chat with Dubai Welcome, shared with WhatsApp. The + starts a
          // separate chat in the app; those sit indented under it.
          const starting = pathname === CHAT && chats.open === "new";
          // Folded, only the chat that is open shows, so you can see where you are.
          const shown = showChats ? chats.threads : chats.threads.filter((t) => pathname === CHAT && chats.open === t.id);
          return (
            <div key={href} className="v3-navchat">
              <div className="v3-navchat-row" data-current={current ? "" : undefined}>
                {link}
                {chats.threads.length > 0 && (
                  <button
                    type="button"
                    className="v3-navchat-more"
                    aria-expanded={showChats}
                    aria-controls={`${listId}-chats`}
                    aria-label={`${showChats ? "Hide" : "Show"} previous chats (${chats.threads.length})`}
                    title={showChats ? "Hide previous chats" : "Previous chats"}
                    onClick={() => setShowChats((v) => !v)}
                  >
                    <ChevronDown size={16} strokeWidth={2} aria-hidden />
                  </button>
                )}
                <button type="button" className="v3-navchat-new" aria-label="New chat" title="New chat" onClick={() => go("new")}>
                  <Plus size={16} strokeWidth={2.2} aria-hidden />
                </button>
              </div>
              {(shown.length > 0 || starting) && (
                <ul id={`${listId}-chats`} className="v3-subchats" aria-label="Previous chats">
                  {starting && (
                    <li className="v3-chatrow" data-current="">
                      <span className="v3-chatrow-open" aria-current="page">
                        New chat
                      </span>
                    </li>
                  )}
                  {shown.map((t) => (
                    <ChatRow
                      key={t.id}
                      id={t.id}
                      title={t.title}
                      current={pathname === CHAT && chats.open === t.id}
                      onOpen={() => go(t.id)}
                    />
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </nav>

      </div>

      <div className="v3-rail-foot">
        <nav aria-label="Family and settings" className="v3-nav">
          <Link
            href="/v3/family"
            aria-current={isCurrent(pathname, "/v3/family") ? "page" : undefined}
            onClick={onNavigate}
          >
            <UsersRound size={18} strokeWidth={1.8} aria-hidden />
            Family
          </Link>
          <Link
            href="/v3/settings"
            aria-current={isCurrent(pathname, "/v3/settings") ? "page" : undefined}
            onClick={onNavigate}
          >
            <Settings size={18} strokeWidth={1.8} aria-hidden />
            Settings
          </Link>
        </nav>
        <div className="v3-account">
          <span className="v3-avatar" aria-hidden>
            {NADIA.name.charAt(0)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[14px] font-semibold text-warm-white">{NADIA.name}</span>
            <span className="v3-demo-tag">
              Example family
              <Help label="About the example" align="start">
                This is an example: a made-up family, Nadia, Tom, Lea, Sam and Bo the dog, moving from Cape Town. Nothing
                here is real, and nothing you type leaves this browser.
              </Help>
            </span>
          </span>
          <button
            type="button"
            className="v3-logout"
            aria-label="Log out"
            title="Log out"
            onClick={() => {
              onNavigate?.();
              setLoggedOut(true);
            }}
          >
            <LogOut size={17} strokeWidth={1.8} aria-hidden />
          </button>
        </div>
      </div>
    </>
  );
}

/** A chat started in the app, with Rename and Delete behind its ⋯. */
function ChatRow({ id, title, current, onOpen }: { id: string; title: string; current: boolean; onOpen: () => void }) {
  const { open, toggle, close, wrapRef, buttonRef, menuProps } = useMenu();
  const [renaming, setRenaming] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (renaming) input.current?.select();
  }, [renaming]);

  if (renaming) {
    return (
      <li className="v3-chatrow" data-current={current ? "" : undefined}>
        <input
          ref={input}
          defaultValue={title}
          aria-label="Chat name"
          className="v3-chatrow-input"
          onBlur={(e) => {
            renameThread(id, e.target.value);
            setRenaming(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
            if (e.key === "Escape") setRenaming(false);
          }}
        />
      </li>
    );
  }

  return (
    <li className="v3-chatrow" data-current={current ? "" : undefined}>
      <button type="button" className="v3-chatrow-open" aria-current={current ? "page" : undefined} onClick={onOpen}>
        <span className="truncate">{title}</span>
      </button>
      <div ref={wrapRef} className="relative">
        <button
          ref={buttonRef}
          type="button"
          className="v3-chatrow-more"
          aria-label={`More for ${title}`}
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={toggle}
        >
          <MoreHorizontal size={16} aria-hidden />
        </button>
        {open && (
          <div {...menuProps} aria-label={title} className="v3-chatmenu">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                close();
                setRenaming(true);
              }}
            >
              <Pencil size={15} aria-hidden /> Rename
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                close();
                const undo = deleteThread(id);
                showToast({ message: "Chat deleted", action: { label: "Undo", run: undo } });
              }}
            >
              <Trash2 size={15} aria-hidden /> Delete
            </button>
          </div>
        )}
      </div>
    </li>
  );
}

/** The /v3 frame: a Dark Teal rail beside every page, a sheet on phones. */
export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const sheet = useRef<HTMLDialogElement>(null);
  const close = () => sheet.current?.close();
  const { loggedOut, forgotten } = useV3State();
  // Which page is showing, for the few styles that differ by page. Set here
  // rather than found with CSS :has(), which a browser may not recheck when
  // the page changes inside the app.
  const page = pathname.split("/")[2] ?? "chat";

  if (loggedOut) return <LoggedOut />;

  return (
    <div className="v3-shell">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-honey px-4 py-2 font-bold text-dark-teal focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Skip to the page
      </a>

      <aside className="v3-rail v3-rail-fixed" aria-label="Dubai Welcome">
        <RailContent pathname={pathname} />
      </aside>

      <header className="v3-topbar">
        <button type="button" className="v3-iconbtn" aria-label="Open the menu" onClick={() => sheet.current?.showModal()}>
          <Menu size={22} strokeWidth={1.8} aria-hidden />
        </button>
        <Link href="/v3/today" className="flex items-center gap-2.5 text-[15.5px] font-extrabold text-warm-white">
          <AppIcon size={26} className="rounded-md" />
          Dubai Welcome
        </Link>
        {/* Today's way into the chat; on a wide screen it sits at the top of the page itself. */}
        {pathname === "/v3/today" && (
          <Link href={CHAT} className="v3-topchat" aria-label="Open the chat" onClick={() => openThread(MAIN)}>
            <MessageCircle size={20} strokeWidth={1.9} aria-hidden />
          </Link>
        )}
      </header>

      <dialog
        ref={sheet}
        className="v3-sheet"
        aria-label="Menu"
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        <div className="v3-rail">
          <button type="button" className="v3-iconbtn mb-1 self-end" aria-label="Close the menu" onClick={close}>
            <X size={22} strokeWidth={1.8} aria-hidden />
          </button>
          <RailContent pathname={pathname} onNavigate={close} />
        </div>
      </dialog>

      <div className="min-w-0">
        <main id="main" className="v3-main" data-page={page} data-full={page === "chat" && !forgotten ? "" : undefined}>
          {children}
        </main>
      </div>
      <Toaster />
    </div>
  );
}

/** Demo only: what the page shows after Log out. */
function LoggedOut() {
  return (
    <main className="v3-loggedout">
      <AppIcon size={56} />
      <h1 className="mt-5 text-[28px] font-semibold">You’re logged out</h1>
      <button type="button" className="v3-btn v3-btn-primary mt-6" onClick={() => setLoggedOut(false)}>
        Log in again
      </button>
      <p className="mt-3 text-[13px] text-muted">Demo: no password needed.</p>
    </main>
  );
}
