"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ComponentType } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Calendar,
  ChevronsUpDown,
  FolderClosed,
  Info,
  Moon,
  PanelLeft,
  Plus,
  Settings,
  Sun,
  UserRound,
  X,
} from "lucide-react";
import { AppIcon } from "./AppIcon";
import { ChatActions, ChatNameInput } from "./ChatActions";
import { useMenu } from "./useMenu";
import { useChats } from "@/lib/chats";
import { newChat, openChat, useConversation } from "@/lib/conversation";
import { RESIDENT } from "@/lib/data";
import { setThemeChoice } from "@/lib/theme";
import { useTimeline } from "@/lib/timeline";

/** The resident's first initial (bottom left of the sidebar, as in the Claude app). */
export function Initial({ size = 40, className = "" }: { size?: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full bg-honey font-semibold text-dark-teal ${className}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.42) }}
    >
      {RESIDENT.firstName[0]}
    </span>
  );
}

// The desktop sidebar can fold to an icon rail. The choice sits on <html> as
// data-sidebar so the inline script in app/layout.tsx can apply it before paint.
const railListeners = new Set<() => void>();
const isRail = () => document.documentElement.dataset.sidebar === "collapsed";

function toggleRail() {
  const collapse = !isRail();
  if (collapse) document.documentElement.dataset.sidebar = "collapsed";
  else delete document.documentElement.dataset.sidebar;
  try {
    if (collapse) localStorage.setItem("dw-sidebar", "collapsed");
    else localStorage.removeItem("dw-sidebar");
  } catch {}
  railListeners.forEach((l) => l());
}

function useRail() {
  return useSyncExternalStore(
    (cb) => {
      railListeners.add(cb);
      return () => railListeners.delete(cb);
    },
    isRail,
    () => false,
  );
}

const rowBase = "flex h-[42px] items-center gap-3 rounded-[8px] px-3 text-[15px] lg:rail:justify-center lg:rail:px-0";
const label = "truncate lg:rail:hidden";

/**
 * Wide screens: a sidebar that folds to an icon rail.
 * Phones: the same sidebar as a drawer, opened from the menu button.
 */
export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const rail = useRail();
  const { docs } = useTimeline();
  const recent = [...docs].sort((a, b) => b.saved.localeCompare(a.saved)).slice(0, 5);
  // Every saved chat (up to 50); the list scrolls.
  const chats = useChats();
  const [renaming, setRenaming] = useState<string | null>(null);
  const { chatId } = useConversation();
  const closeRef = useRef<HTMLButtonElement>(null);

  // Keep the open chat in view when the list scrolls.
  useEffect(() => {
    if (chatId) document.getElementById(`side-chat-${chatId}`)?.scrollIntoView({ block: "nearest" });
  }, [chatId, open]);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    // Escape in a rename or delete box closes only that box.
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !document.querySelector("dialog[open]") && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const nav = [
    { href: "/calendar", text: "Calendar", icon: Calendar },
    { href: "/vault", text: "Vault", icon: FolderClosed },
  ];

  return (
    <>
      {open && <div aria-hidden="true" onClick={onClose} className="fixed inset-0 z-40 bg-dark-teal/50 lg:hidden" />}

      <aside
        id="sidebar"
        aria-label="Menu"
        className={`fixed inset-y-0 left-0 z-50 flex w-[290px] max-w-[85vw] flex-col bg-dark-teal text-side-text duration-200 lg:static lg:z-auto lg:w-[264px] lg:max-w-none lg:translate-x-0 lg:transition-[width] lg:rail:w-[68px] dark:border-r dark:border-side-edge ${
          // Shown at once when opening (so focus can move in); hidden only after sliding out.
          open ? "visible translate-x-0 transition-[translate]" : "-translate-x-full transition-[translate,visibility] max-lg:invisible"
        }`}
      >
        <div className="flex h-14 shrink-0 items-center justify-between gap-2 px-3 lg:h-16 lg:rail:justify-center">
          <Link href="/" onClick={onClose} className="flex items-center gap-3 rounded-[8px] px-1 lg:rail:hidden">
            <AppIcon size={32} />
            <span className="text-[16px] font-bold">Dubai Welcome</span>
          </Link>
          <button
            type="button"
            onClick={toggleRail}
            aria-label={rail ? "Open sidebar" : "Close sidebar"}
            title={rail ? "Open sidebar" : "Close sidebar"}
            className="hidden size-9 items-center justify-center rounded-[8px] text-side-muted hover:bg-white/5 hover:text-side-text lg:flex"
          >
            <PanelLeft size={18} strokeWidth={1.6} />
          </button>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="flex size-10 items-center justify-center rounded-[8px] text-side-muted hover:bg-white/5 hover:text-side-text lg:hidden"
          >
            <X size={20} strokeWidth={1.6} />
          </button>
        </div>

        <nav aria-label="Main" className="mt-1 flex flex-col gap-1 px-3">
          <Link
            href="/"
            onClick={() => {
              newChat();
              onClose();
            }}
            title="New chat"
            className={`${rowBase} font-semibold hover:bg-white/5`}
          >
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-amber text-dark-teal">
              <Plus size={17} strokeWidth={2} />
            </span>
            <span className={label}>New chat</span>
          </Link>
          {nav.map(({ href, text, icon: Icon }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={onClose}
                title={text}
                aria-current={active ? "page" : undefined}
                className={`${rowBase} ${
                  active ? "bg-honey font-semibold text-dark-teal" : "text-side-muted hover:bg-white/5 hover:text-side-text"
                }`}
              >
                <span className="flex size-7 shrink-0 items-center justify-center">
                  <Icon size={18} strokeWidth={1.65} />
                </span>
                <span className={label}>{text}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-7 flex min-h-0 flex-1 flex-col overflow-y-auto px-3 pb-3 [scrollbar-color:var(--color-side-edge)_transparent] [scrollbar-width:thin] lg:rail:hidden">
          {chats.length > 0 && (
            <>
              <p className="shrink-0 px-3 text-[12px] font-semibold tracking-[0.12em] text-side-muted uppercase">Recent chats</p>
              {/* Scrolls on its own past half the screen, and gives way so Recent letters stays in view. */}
              <ul className="-mx-1 mt-2 mb-6 max-h-[50dvh] min-h-0 overflow-y-auto px-1 py-0.5 [scrollbar-color:var(--color-side-edge)_transparent] [scrollbar-width:thin]">
                {chats.map((chat) => {
                  const current = pathname === "/" && chatId === chat.id;
                  return (
                    <li key={chat.id} className="group relative">
                      {renaming === chat.id ? (
                        <ChatNameInput
                          chat={chat}
                          tone="side"
                          onDone={() => {
                            setRenaming(null);
                            setTimeout(() => document.getElementById(`side-chat-${chat.id}`)?.focus());
                          }}
                        />
                      ) : (
                        <>
                          <Link
                            id={`side-chat-${chat.id}`}
                            href="/"
                            onClick={() => {
                              openChat(chat.id);
                              onClose();
                            }}
                            aria-current={current ? "page" : undefined}
                            className="block truncate rounded-[8px] py-[9px] pr-10 pl-3 text-[14px] text-side-text hover:bg-white/5 aria-[current=page]:bg-honey aria-[current=page]:font-semibold aria-[current=page]:text-dark-teal"
                          >
                            {chat.title}
                          </Link>
                          {/* ⋯ shows on hover or focus, always on touch screens and for the open chat. */}
                          <ChatActions
                            chat={chat}
                            tone="side"
                            onHoney={current}
                            onRenameInline={() => setRenaming(chat.id)}
                            className={`absolute top-1/2 right-1 -translate-y-1/2 has-aria-expanded:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100 ${
                              current ? "opacity-100" : "opacity-0"
                            }`}
                          />
                        </>
                      )}
                    </li>
                  );
                })}
              </ul>
            </>
          )}
          <p className="shrink-0 px-3 text-[12px] font-semibold tracking-[0.12em] text-side-muted uppercase">Recent letters</p>
          <ul className="mt-2 shrink-0">
            {recent.map((doc) => (
              <li key={doc.id}>
                <Link
                  href={`/vault/${doc.id}`}
                  onClick={onClose}
                  aria-current={pathname.startsWith(`/vault/${doc.id}`) ? "page" : undefined}
                  className="block truncate rounded-[8px] px-3 py-[9px] text-[14px] text-side-text hover:bg-white/5 aria-[current=page]:bg-white/10 aria-[current=page]:font-semibold"
                >
                  {doc.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <AccountMenu onNavigate={onClose} />
      </aside>
    </>
  );
}

/** The initial at the bottom left opens Personal info, Settings and the theme switch. */
function AccountMenu({ onNavigate }: { onNavigate: () => void }) {
  const { open, toggle, close, wrapRef, buttonRef, menuProps } = useMenu();

  const pick = () => {
    close();
    onNavigate();
  };

  const toggleTheme = () => {
    setThemeChoice(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
    close(true);
  };

  const item =
    "flex h-[42px] w-full items-center gap-3 rounded-[8px] px-3 text-left text-[15px] text-ink outline-none hover:bg-ink/5 focus-visible:bg-ink/5";

  return (
    <div ref={wrapRef} className="relative mt-auto shrink-0 border-t border-side-rule p-3">
      <button
        ref={buttonRef}
        type="button"
        onClick={toggle}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${RESIDENT.name}: personal info, settings and theme`}
        title={RESIDENT.name}
        className="flex w-full items-center gap-3 rounded-[10px] p-2 text-left hover:bg-white/5 lg:rail:justify-center lg:rail:p-1"
      >
        <Initial size={36} />
        <span className="min-w-0 flex-1 leading-tight lg:rail:hidden">
          <span className="block truncate text-[14px] font-semibold">{RESIDENT.name}</span>
          <span className="block truncate text-[12px] text-side-muted">{RESIDENT.status}</span>
        </span>
        <ChevronsUpDown size={16} strokeWidth={1.6} className="shrink-0 text-side-muted lg:rail:hidden" />
      </button>

      {open && (
        <div
          {...menuProps}
          aria-label="Account"
          className="absolute right-3 bottom-full left-3 z-10 mb-1 rounded-[12px] border border-line bg-surface p-1.5 text-ink shadow-[0_12px_32px_rgba(15,47,43,0.22)] lg:rail:right-auto lg:rail:bottom-3 lg:rail:left-full lg:rail:mb-0 lg:rail:ml-2 lg:rail:w-[240px]"
        >
          <MenuLink href="/profile" icon={UserRound} text="Personal info" className={item} onPick={pick} />
          <MenuLink href="/settings" icon={Settings} text="Settings" className={item} onPick={pick} />
          <div role="separator" className="my-1.5 border-t border-line" />
          <button type="button" role="menuitem" onClick={toggleTheme} className={item}>
            <Moon size={17} strokeWidth={1.6} className="text-muted dark:hidden" />
            <Sun size={17} strokeWidth={1.6} className="hidden text-muted dark:block" />
            <span className="dark:hidden">Dark mode</span>
            <span className="hidden dark:inline">Light mode</span>
          </button>
          <div role="separator" className="my-1.5 border-t border-line" />
          <MenuLink href="/settings#about" icon={Info} text="About this test version" className={item} onPick={pick} />
        </div>
      )}
    </div>
  );
}

function MenuLink({
  href,
  icon: Icon,
  text,
  className,
  onPick,
}: {
  href: string;
  icon: ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
  text: string;
  className: string;
  onPick: () => void;
}) {
  return (
    <Link href={href} role="menuitem" onClick={onPick} className={className}>
      <Icon size={17} strokeWidth={1.6} className="text-muted" />
      {text}
    </Link>
  );
}
