"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { MessageCircle, Plus, Search } from "lucide-react";
import { ChatActions, ChatNameInput } from "@/components/ChatActions";
import { Page, PageHeader } from "@/components/ui";
import { lastSaid, useChats } from "@/lib/chats";
import { newChat, openChat } from "@/lib/conversation";
import { useHydrated } from "@/lib/timeline";

export function ChatsView() {
  const chats = useChats();
  const hydrated = useHydrated();
  const [query, setQuery] = useState("");
  const [renaming, setRenaming] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const q = query.trim().toLowerCase();
  const shown = q
    ? chats.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.messages.some((m) => m.role === "user" && m.text?.toLowerCase().includes(q)),
      )
    : chats;

  return (
    <Page>
      <PageHeader
        title="Chats"
        subtitle="Your conversations, kept on this device."
        action={
          <Link
            href="/"
            onClick={newChat}
            className="inline-flex h-[46px] items-center gap-2 rounded-[8px] bg-amber px-[17px] text-[15px] font-semibold text-dark-teal hover:bg-[#eaad6c]"
          >
            <Plus size={17} strokeWidth={2} />
            New chat
          </Link>
        }
      />

      {hydrated && (
        <div className="mt-8 max-w-[760px] lg:mt-[48px]">
          {chats.length === 0 ? (
            <div className="rounded-[12px] border border-line bg-surface px-6 py-10 text-center">
              <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-tile text-ink">
                <MessageCircle size={22} strokeWidth={1.6} />
              </span>
              <p className="mt-4 text-[18px] font-semibold">No chats yet</p>
              <p className="mx-auto mt-1 max-w-[420px] text-[15px] text-muted">
                When you ask about a letter, the chat is kept here so you can come back to it.
              </p>
            </div>
          ) : (
            <>
              <label className="relative block">
                <span className="sr-only">Search your chats</span>
                <Search
                  size={18}
                  strokeWidth={1.6}
                  className="pointer-events-none absolute top-1/2 left-[18px] -translate-y-1/2 text-muted"
                />
                <input
                  ref={searchRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search your chats"
                  className="h-[57px] w-full rounded-[12px] border border-line bg-surface pr-4 pl-[50px] text-[15px] text-ink outline-none placeholder:text-muted focus:border-ink/40"
                />
              </label>

              <p className="mt-6 text-[14px] text-muted">
                {q ? `${shown.length} of ${chats.length} chats` : `${chats.length} chat${chats.length === 1 ? "" : "s"}`}
              </p>

              <ul className="mt-2 divide-y divide-line border-y border-line">
                {shown.map((chat) => {
                  const said = lastSaid(chat);
                  return (
                    <li key={chat.id} className="flex items-center gap-2">
                      {renaming === chat.id ? (
                        <div className="min-w-0 flex-1 py-[9px]">
                          <ChatNameInput
                            chat={chat}
                            tone="page"
                            onDone={() => {
                              setRenaming(null);
                              setTimeout(() => document.getElementById(`chat-${chat.id}`)?.focus());
                            }}
                          />
                        </div>
                      ) : (
                        <Link
                          id={`chat-${chat.id}`}
                          href="/"
                          onClick={() => openChat(chat.id)}
                          className="min-w-0 flex-1 rounded-[8px] px-2 py-4 hover:bg-tile/60"
                        >
                          <span className="block truncate text-[16px] font-semibold">{chat.title}</span>
                          {said && said !== chat.title && (
                            <span className="mt-0.5 block truncate text-[14px] text-muted">{said}</span>
                          )}
                        </Link>
                      )}
                      <ChatActions
                        chat={chat}
                        className="shrink-0"
                        onRenameInline={() => setRenaming(chat.id)}
                        onDeleted={() => setTimeout(() => searchRef.current?.focus())}
                      />
                    </li>
                  );
                })}
              </ul>
              {q && shown.length === 0 && <p className="mt-6 text-[15px] text-muted">No chats match “{query.trim()}”.</p>}
            </>
          )}

          <p className="mt-6 text-[14px] text-muted">
            Chats are kept in this browser only, up to the 50 most recent. Photos aren’t kept. You can clear everything
            in{" "}
            <Link href="/settings" className="font-semibold text-ink underline underline-offset-2">
              Settings
            </Link>
            .
          </p>
        </div>
      )}
    </Page>
  );
}
