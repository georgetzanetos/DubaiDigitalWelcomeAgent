# Dubai Welcome v3: chat first

v3 lives at `/v3`, next to the original app at `/` and Anton's v2 at `/v2` (see `README_AD.md`). It starts from
Anton's v2 (planner, letters, scam check, home and school, family) and puts the chat first, with the brand of the
original app.

## What changed from v2

- **Chat is the first page.** One continuous chat with Dubai Welcome: the family's WhatsApp messages, then everything
  sent since, here or on WhatsApp, each marked with where it came from. **New chat** starts a separate chat in the app,
  listed under Chats, with Rename and Delete. Everything is kept in this browser.
- **What the chat does lands in the app.** "Done: …" marks a step done (after asking), a pasted message is checked for
  scams and kept in Scam check and Today, and the sample letter (+ menu) is added to Letters, the Calendar and the Move
  plan on "yes". "Forget me" asks first.
- **Today** is the second page, with the landing countdown.
- **Calendar** is Anton's weekly family planner, one column per person, over the whole move, with month arrows and a
  Today button. The month-grid calendar is gone.
- **Move plan** is a plain list: before you fly, landing day, after you land. Tap a step for where its date comes from.
- **No explanatory text on pages.** Explanations sit behind a small **?** (hover on desktop, tap on phones).
- **Brand**: colours, type, logo, message box and buttons come from the original app (`src/app/globals.css`,
  `src/components`).

## Where things are

- `src/v3/`: the components. `ChatView.tsx` (chat), `chats.ts` (saved chats), `assistant.ts` (stand-in replies until
  the agent is connected), `store.ts` (plan state the chat changes), `Help.tsx` (the ?), `Calendar.tsx`, `PlanList.tsx`.
- `src/app/v3/`: the routes.
- Demo-only: "Send as WhatsApp" in the + menu sends the next message as if it came from WhatsApp.

The replies come from `assistant.ts`, which only answers from the demo family's plan and letters. Swap `answer()` for a
call to the agent once the backend exists.
