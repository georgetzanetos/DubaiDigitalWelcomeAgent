"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type ComponentType } from "react";
import { createPortal } from "react-dom";
import { MoreHorizontal, Pencil, Trash2, X } from "lucide-react";
import { useMenu } from "./useMenu";
import { renameChat, type ChatRecord } from "@/lib/chats";
import { removeChat } from "@/lib/conversation";
import { showToast } from "@/lib/toast";

const MENU_WIDTH = 180;
const MENU_HEIGHT = 96;

// Phones and touch screens get a sheet from the bottom; computers get a small menu.
const SHEET_QUERY = "(max-width: 1023.98px), (pointer: coarse)";

function useWantsSheet() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(SHEET_QUERY);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(SHEET_QUERY).matches,
    () => false,
  );
}

/**
 * The ⋯ button beside a chat. On a phone it opens a sheet from the bottom with the
 * chat's name, then Rename and Delete; on a computer, a small menu from the button.
 * Delete happens at once, with "Chat deleted · Undo" at the bottom of the screen.
 */
export function ChatActions({
  chat,
  tone = "page",
  onHoney = false,
  className = "",
  onRenameInline,
  onDeleted,
}: {
  chat: ChatRecord;
  /** "side" for the dark sidebar, "page" for light pages. */
  tone?: "side" | "page";
  /** The row is the open chat, drawn as a honey pill. */
  onHoney?: boolean;
  className?: string;
  /** On a computer, rename right in the list instead of in a sheet. */
  onRenameInline?: () => void;
  onDeleted?: () => void;
}) {
  const { open, toggle, close, wrapRef, buttonRef, menuProps } = useMenu();
  const wantsSheet = useWantsSheet();
  const [sheet, setSheet] = useState<"menu" | "rename" | null>(null);
  const [pos, setPos] = useState({ top: 0, left: 0, below: true });

  const onButton = () => {
    if (window.matchMedia(SHEET_QUERY).matches) {
      setSheet("menu");
      return;
    }
    if (!open) {
      const r = buttonRef.current!.getBoundingClientRect();
      const below = r.bottom + 6 + MENU_HEIGHT <= window.innerHeight - 8;
      setPos({
        top: below ? r.bottom + 6 : r.top - 6 - MENU_HEIGHT,
        left: Math.max(8, Math.min(r.right - MENU_WIDTH, window.innerWidth - MENU_WIDTH - 8)),
        below,
      });
    }
    toggle();
  };

  // The menu doesn't follow the button, so it closes when the page scrolls or resizes.
  useEffect(() => {
    if (!open) return;
    const shut = () => close();
    window.addEventListener("resize", shut);
    window.addEventListener("scroll", shut, true);
    return () => {
      window.removeEventListener("resize", shut);
      window.removeEventListener("scroll", shut, true);
    };
  }, [open, close]);

  const closeSheet = () => {
    setSheet(null);
    // Once the sheet has gone (the page is blocked while it is open).
    setTimeout(() => buttonRef.current?.focus());
  };

  const rename = () => {
    close();
    if (onRenameInline) onRenameInline();
    else setSheet("rename");
  };

  const remove = () => {
    close();
    setSheet(null);
    const undo = removeChat(chat.id);
    showToast({ message: "Chat deleted", action: { label: "Undo", run: undo } });
    onDeleted?.();
  };

  const buttonTone = onHoney
    ? "text-dark-teal/75 hover:bg-dark-teal/10 hover:text-dark-teal aria-expanded:bg-dark-teal/10"
    : tone === "side"
      ? "text-side-muted hover:bg-white/10 hover:text-side-text aria-expanded:bg-white/10 aria-expanded:text-side-text"
      : "text-muted hover:bg-tile hover:text-ink aria-expanded:bg-tile aria-expanded:text-ink";

  return (
    <div ref={wrapRef} className={className}>
      <button
        ref={buttonRef}
        type="button"
        onClick={onButton}
        aria-haspopup={wantsSheet ? "dialog" : "menu"}
        aria-expanded={open || sheet !== null}
        aria-label={`More options for ${chat.title}`}
        title="More options"
        className={`flex items-center justify-center ${tone === "side" ? "size-8 rounded-[6px]" : "size-10 rounded-[8px]"} ${buttonTone}`}
      >
        <MoreHorizontal size={18} strokeWidth={1.8} />
      </button>

      {open &&
        createPortal(
          <div
            {...menuProps}
            aria-label={`Options for ${chat.title}`}
            style={{
              top: pos.top,
              left: pos.left,
              width: MENU_WIDTH,
              transformOrigin: pos.below ? "top right" : "bottom right",
            }}
            className="fixed z-[60] animate-menu-in rounded-[12px] border border-line bg-surface p-1.5 text-ink shadow-[0_12px_32px_rgba(15,47,43,0.18)] motion-reduce:animate-none"
          >
            <Option role="menuitem" compact icon={Pencil} title="Rename" onClick={rename} />
            <Option role="menuitem" compact danger icon={Trash2} title="Delete" onClick={remove} />
          </div>,
          document.body,
        )}

      {sheet && (
        <ChatSheet
          chat={chat}
          mode={sheet}
          onRename={() => setSheet("rename")}
          onDelete={remove}
          onClose={closeSheet}
        />
      )}
    </div>
  );
}

/** One option: an icon and its name. */
function Option({
  icon: Icon,
  title,
  danger = false,
  compact = false,
  ...props
}: {
  icon: ComponentType<{ size?: number; strokeWidth?: number }>;
  title: string;
  danger?: boolean;
  compact?: boolean;
  role?: string;
  autoFocus?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      {...props}
      className={`flex w-full items-center gap-3 rounded-[8px] px-3 text-left font-medium outline-none hover:bg-tile focus-visible:bg-tile ${
        compact ? "h-10 text-[14px]" : "h-[52px] text-[16px]"
      } ${danger ? "text-danger" : "text-ink"}`}
    >
      <Icon size={compact ? 16 : 19} strokeWidth={1.8} />
      {title}
    </button>
  );
}

/** The phone sheet: the chat's name, then Rename and Delete, or the rename box. */
function ChatSheet({
  chat,
  mode,
  onRename,
  onDelete,
  onClose,
}: {
  chat: ChatRecord;
  mode: "menu" | "rename";
  onRename: () => void;
  onDelete: () => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);

  // Drag the bar at the top down to close.
  const drag = useRef<{ y: number; dy: number } | null>(null);
  const settle = () => {
    const dy = drag.current?.dy ?? 0;
    drag.current = null;
    if (dy > 80) onClose();
    else if (ref.current) ref.current.style.transform = "";
  };

  return createPortal(
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="mx-0 mt-auto mb-0 w-full max-w-none animate-sheet-in rounded-t-[26px] border-t border-line bg-canvas p-0 text-ink shadow-[0_-12px_40px_rgba(15,47,43,0.25)] backdrop:animate-fade-in backdrop:bg-dark-teal/50 motion-reduce:animate-none sm:mx-auto sm:max-w-[480px]"
    >
      <div className="px-4 pb-[max(20px,env(safe-area-inset-bottom))]">
        <div
          aria-hidden="true"
          onPointerDown={(e) => {
            drag.current = { y: e.clientY, dy: 0 };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!drag.current || !ref.current) return;
            drag.current.dy = Math.max(0, e.clientY - drag.current.y);
            ref.current.style.transform = `translateY(${drag.current.dy}px)`;
          }}
          onPointerUp={settle}
          onPointerCancel={settle}
          className="flex h-7 cursor-grab touch-none items-center justify-center"
        >
          <span className="h-1.5 w-10 rounded-full bg-ink/20" />
        </div>

        <div className="flex items-center gap-3 pb-2 pl-3">
          <h2 id={titleId} className="min-w-0 flex-1 truncate text-[17px] font-semibold">
            {chat.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-10 shrink-0 items-center justify-center rounded-full text-muted hover:bg-tile hover:text-ink"
          >
            <X size={19} strokeWidth={1.8} />
          </button>
        </div>

        {mode === "menu" ? (
          <div className="border-t border-line pt-2">
            <Option autoFocus icon={Pencil} title="Rename" onClick={onRename} />
            <Option danger icon={Trash2} title="Delete" onClick={onDelete} />
          </div>
        ) : (
          <RenameForm chat={chat} onDone={onClose} />
        )}
      </div>
    </dialog>,
    document.body,
  );
}

function RenameForm({ chat, onDone }: { chat: ChatRecord; onDone: () => void }) {
  const [name, setName] = useState(chat.title);
  const inputId = useId();
  const trimmed = name.trim();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!trimmed) return;
        if (trimmed !== chat.title) renameChat(chat.id, trimmed);
        onDone();
      }}
      className="border-t border-line px-1 pt-4"
    >
      <label htmlFor={inputId} className="sr-only">
        Chat name
      </label>
      <input
        id={inputId}
        value={name}
        onChange={(e) => setName(e.target.value)}
        onFocus={(e) => e.currentTarget.select()}
        maxLength={80}
        autoFocus
        autoComplete="off"
        className="h-[48px] w-full rounded-[12px] border border-line bg-surface px-3 text-[16px] text-ink outline-none focus:border-ink/40"
      />
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onDone}
          className="h-[48px] rounded-[12px] border border-line bg-canvas text-[15px] font-semibold text-ink hover:border-ink/40"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!trimmed}
          className="h-[48px] rounded-[12px] bg-amber text-[15px] font-semibold text-dark-teal hover:bg-[#eaad6c] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Save
        </button>
      </div>
    </form>
  );
}

/**
 * Rename in place, on a computer: the chat's name becomes a text box.
 * Enter or clicking away saves; Escape keeps the old name.
 */
export function ChatNameInput({
  chat,
  tone,
  onDone,
}: {
  chat: Pick<ChatRecord, "id" | "title">;
  tone: "side" | "page";
  onDone: () => void;
}) {
  const [name, setName] = useState(chat.title);
  const finished = useRef(false);

  const finish = (save: boolean) => {
    if (finished.current) return;
    finished.current = true;
    const trimmed = name.trim();
    if (save && trimmed && trimmed !== chat.title) renameChat(chat.id, trimmed);
    onDone();
  };

  return (
    <input
      value={name}
      onChange={(e) => setName(e.target.value)}
      onFocus={(e) => e.currentTarget.select()}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          finish(true);
        } else if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          finish(false);
        }
      }}
      onBlur={() => finish(true)}
      maxLength={80}
      autoFocus
      autoComplete="off"
      aria-label="Chat name"
      className={
        tone === "side"
          ? "block h-[37px] w-full rounded-[8px] border border-honey/70 bg-white/10 px-3 text-[14px] text-side-text outline-none"
          : "block h-[48px] w-full rounded-[10px] border border-ink/30 bg-surface px-3 text-[16px] font-semibold text-ink outline-none"
      }
    />
  );
}
