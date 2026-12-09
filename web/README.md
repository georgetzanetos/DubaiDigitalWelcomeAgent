# Dubai Welcome

The resident app: open it, photograph or upload a letter, and ask about it. Built with the Dubai Welcome brand kit, in light and dark.

```bash
cd web
npm install
npm run dev        # http://localhost:3000
```

## What's here

Chat is the home screen. Around it the app works like the Claude app, in the Dubai Welcome colours:

- **Opening** (`src/components/Intro.tsx`, timing in `globals.css`): about two seconds, once per visit. The app icon appears on dark teal, then its arch opens and you go through it into the chat. A tap skips it; with reduced motion it only fades.
- **Sidebar** (`src/components/Sidebar.tsx`): New chat, Chats, Calendar, Vault, then Recent chats and Recent letters. On wide screens it folds to an icon rail; on phones it is a drawer opened from the round menu button at the top left.
- **Account menu**: the resident's first initial at the bottom left of the sidebar opens Personal info, Settings, the light/dark switch and "About this test version".
- **Message box** (`src/components/Composer.tsx`): a round + for Take a photo, Photos, Files or a sample letter; voice typing with the microphone; a round send button that becomes stop while a reply is on its way.
- **The conversation** (`src/lib/conversation.ts`) stays put while you visit the calendar or vault; New chat starts again.
- **Chat history** (`src/lib/chats.ts`): once the resident says something, the chat is kept on this device and listed under Recent chats and on the Chats page, where it can be reopened or searched. Each chat has a ⋯ button (`src/components/ChatActions.tsx`): on phones it opens a sheet from the bottom naming the chat, with Rename and Delete; on computers a small menu, and Rename edits the name in place. Delete happens at once, with "Chat deleted · Undo" at the bottom of the screen for 8 seconds (`src/lib/toast.ts`, `src/components/Toaster.tsx`). The open chat is marked in honey in the sidebar. A chat about a document keeps that document, so it carries on answering from it.
- **Chat about a document**: the button on a document page starts a chat about that document only. It answers from its reading (what to do, by when, who sent it) and writes a draft reply the resident can change, copy and send themselves.

| Route       | Screen                                                                                    |
| ----------- | ----------------------------------------------------------------------------------------- |
| `/`         | Chat: photo, upload, sample letter or a question. `?q=...` asks a question on arrival     |
| `/calendar` | Month view in Dubai time; pick a day to see what's due. `?date=2027-05-12`                 |
| `/chats`    | Past chats on this device: reopen, search, rename or delete                               |
| `/vault`    | Saved letters and notes with search                                                       |
| `/vault/<id>` | One document: what it is, whether it matters, by when, next steps, and Chat about this  |
| `/vault/<id>/original` | The document as it was saved (a real upload's photo or PDF would show here)     |
| `/profile`  | Personal info: the resident's name and situation                                          |
| `/settings` | Theme, connectors (coming soon), language, clearing what's saved on this device            |

- **Brand tokens** live in `src/app/globals.css` (Warm White / Dark Teal canvases, Honey Cream for the current tab, Soft Amber for actions, Burnt Orange for the quoted line).
- **Theme and sidebar**: the theme (Settings or the account menu) and a folded sidebar are saved in `localStorage` and applied before first paint; with no saved theme the app follows the device.
- **Fonts**: Manrope for everything, Noto Sans Arabic for anything marked `lang="ar"`.
- **App icon and logo**: the arch over the skyline (the light tile), in `public/icons/`. It is the menu logo (`src/components/AppIcon.tsx`), the browser-tab icon and the home-screen icon (`apple-icon.png`, and `src/app/manifest.ts` for Android).

## Demo data and what is not connected yet

Everything in `src/lib/data.ts` is invented for the prototype, and the clock is fixed to Monday 10 May 2027 (`TODAY`).

- **Photos and uploads stay in the browser.** The app shows the picture in the chat but cannot read it yet: reading needs the Welcome agent in `agent/`, which runs in the WhatsApp and Discord test groups and has no web API. The chat says so and offers the sample letter instead.
- **Voice typing** uses the browser's own speech recognition, so in Chrome the audio is processed by Google's speech service. It fills the box; nothing is sent until the resident presses send. Where the browser has none, the app says so.
- **Each document's reading** (`reading` in `src/lib/data.ts`) is written by hand in the agent's shape. Quotes are copied from the letter, and "If nothing is done" says "The letter does not say" when it doesn't, as AGENTS.md asks.
- **The sample letter** (an invented Emirates ID appointment notice) shows the agent's answer shape from `agent/AGENTS.md` section 3: What this is, Does it matter, By when, If nothing is done, Next steps, then "Shall I add this to your timeline?". Saying yes saves it to `localStorage` (`src/lib/timeline.ts`), and it appears in the calendar and vault.
- **Chat history is kept in this browser only** (`localStorage`, key `dw-chats`, the 50 most recent). Photos are never kept: a reopened chat shows the photo's name instead. Where history lives once there is a backend, and whether the agent should search past chats and documents when it answers (a data store or retrieval), is still open for the team.
- **Connectors** in Settings (WhatsApp, email, calendar, Google Maps, files) are a list only. None is connected; each says what it would do.
- **`src/lib/assistant.ts`** stands in for the agent when people type a question. It only searches the saved documents: a date with where it came from, a choice when two documents match, and "Do you remember who sent it?" when none do. Swap `answer()` for a call to the real backend.
