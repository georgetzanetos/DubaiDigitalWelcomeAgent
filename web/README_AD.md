# Dubai Welcome, web page v2 (AD)

A second design of the Dubai Welcome resident web page, built as a copy beside the original. It lives under `/v2`. The original app at `/` and its routes are unchanged.

## What the names mean

- **v2**: the version of the web page. It has nothing to do with the agent's own version numbers (such as "Welcome agent v2").
- **AD**: who made it, Anton Deken. Every new file ends in `_AD`, so it is clear which files belong to this copy.

## Run it

```bash
cd web
npm install
npm run dev        # then open http://localhost:3000/v2
```

## Screens

| Route | Screen |
| --- | --- |
| `/v2` | Today: the next step as one sentence, then the next nine weeks as the family planner |
| `/v2/plan` | The move plan: every step, from the first form to Bo's flight |
| `/v2/calendar` | The plan by month, with the chosen day's steps beside it |
| `/v2/letters` | Every letter, who it is for, whether it needs you and the date it sets |
| `/v2/letters/<id>` | One letter in plain words, each line keyed to the passage it comes from |
| `/v2/letters/<id>/original` | The letter as it arrived |
| `/v2/home-and-school` | Three areas held against the brief the family gave in the chat |
| `/v2/scam-check` | Paste a message: each warning sign, pointing at the words it found it in. `#rta-fine-ar` opens the Arabic example |
| `/v2/groups` | Groups that fit each person, and events after landing |
| `/v2/chat` | The family's WhatsApp conversation the plan came from |
| `/v2/family` | One section per person: next steps, what is done, their letters |
| `/v2/settings` | Light or dark, what the page keeps, and Forget me |

Letter ids: `offer-letter`, `sam-place-offer`, `lea-assessment`, `movers-quote`, `bo-vet-record`.

## The idea

The app at `/` follows the pattern most apps in this category share: a sidebar, a greeting, a chat box, cards and labels. v2 tries a different starting point: the three questions a family moving country has every morning. What is next, who does it, and is that date real?

So v2 lays the move out like the family's wall planner:

- **The next step is one sentence**, with one block beside it: the date, what kind of date it is and where it comes from, and the two things to do (open the letter, mark it done).
- **A lane per person.** Nadia, Tom, Lea (7), Sam (11) and Bo the dog each get a lane; the weeks run down. Steps the whole family shares run as one bar across the lanes. Arrival day is the one heavy band, with what follows it.
- **The kind of date is drawn, not written in a badge.** A filled orange point is a deadline (a rule or a letter sets it). A window to check is shaded amber across its people's lanes for as many weeks as it lasts. An open ring is a suggested date, a filled square is fixed (already booked). The key is shown once.
- **Every date says where it comes from:** the letter, quoted word for word; a rule, marked "check"; a booking; or "our suggestion".
- **Choose a step** and its detail opens inline under its week; the steps it waits on and the ones it unlocks light up.
- **Letters are read in plain words.** Every line carries a key to the passage it comes from; pointing at a line sweeps a highlighter over those words on the letter itself. Nothing on the letter is highlighted until you point.
- **Phones** get one agenda with a person switcher instead of five lanes, with the same week notes (New Year's Day, Ramadan, Bo staying behind).
- Honey marks this week and what is selected. The Dark Teal rail stays in both themes. Manrope throughout, Noto Sans Arabic for Arabic.

## Files

All new files sit in two folders.

`src/app/v2/`: the routes (`layout.tsx` and a `page.tsx` per screen).

`src/v2/`:

| File | What it holds |
| --- | --- |
| `data_AD.ts` | The made-up family, letters, steps, seasons, areas, scam examples, groups, events and chat |
| `dates_AD.ts` | Day maths and date formats (UTC only, so server and browser agree) |
| `store_AD.ts`, `forgotten_AD.ts` | Steps marked as done and "Forget me", kept in this browser |
| `scam_AD.ts` | The word-based scam checker, in English and Arabic |
| `v2_AD.css` | Every style for the copy, scoped under `.v2` |
| `Shell_AD.tsx` | The rail, the top strip, the phone menu |
| `NextStep_AD.tsx`, `Planner_AD.tsx`, `TodayExtras_AD.tsx` | Today and the move plan |
| `Letter_AD.tsx`, `Paper_AD.tsx` | A letter's reading and the letter itself |
| `Calendar_AD.tsx` | The month view |
| `Compare_AD.tsx`, `ScamCheck_AD.tsx`, `Chat_AD.tsx` | Home and school, scam check, chat |
| `Groups_AD.tsx`, `Family_AD.tsx`, `Settings_AD.tsx` | Groups and events, the family, settings |
| `ui_AD.tsx`, `Personal_AD.tsx` | Date marks, the key, initials, page headings, the emptied state |

**One shared file changed:** `src/components/AppShell.tsx` gets two lines, so routes under `/v2` skip the original frame. Every route outside `/v2` renders exactly as before: 28 screenshots of the original routes (1440 and 375 px, light and dark) are pixel-identical with and without the change.

## Demo data

- Everything is made up: the family, the letters, the employer, the schools, the areas, the figures, the groups and the events. A badge on every screen says so.
- The clock is fixed: today is Tuesday 15 December 2026, and the family lands on Wednesday 3 February 2027 (`TODAY` and `ARRIVAL` in `data_AD.ts`).
- Rules (visas, attestation, pet import, Ejari, DEWA) are written generally and marked "check": they need checking against current official sources before anyone relies on them. Ramadan and Eid show expected dates; the moon sighting decides.
- Rents, fees and the cash needed before the keys are demo figures, not market data.
- The Arabic has not been checked by a native speaker yet.
- The links in the two made-up scam messages are invented. The page only shows them defanged (`bit[.]ly`); do not visit them.

## What it does not do

- It is not connected to the agent or to any model, and it makes no network calls of its own. The scam check is a small word-based checker; it names warning signs and never calls a message safe.
- It keeps one thing in the browser: the steps marked as done, and whether "Forget me" was used (`localStorage` key `dw-v2`). Light or dark uses the original app's `dw-theme` key.

## Accessibility

- Keyboard: a skip link, visible focus rings, and calendar days that move with the arrow keys, Home and End.
- Reduced motion: every transition and animation becomes an instant change.
- Arabic is set right to left in Noto Sans Arabic.
- Text contrast is at least 4.5:1 in both themes (see the brand notes).

## Brand notes

The brand is kept: the name, the arch-over-skyline logo, the colour tokens in `globals.css`, Manrope and Noto Sans Arabic. Where it pushed back:

- Soft Amber on Warm White is about 2.1:1 and Burnt Orange about 3.3:1, too light for text. Both are used for marks and bars only; orange text uses the existing darker `--danger` value (#b4501a light, #f4a77a dark).
- The accents are one warm family (honey, amber, orange), so date kinds are told apart by shape (point, bar, ring, square) rather than colour. That also works for colour-blind readers.
- In dark mode the canvas and the rail are both Dark Teal; v2 darkens the rail (#071a18) and keeps a hairline between them so the two stay apart.
- Soft Amber laid over Dark Teal turns olive, so in dark mode a window is edged in amber instead of shaded.

## Checked

- `npm run lint` and `npm run build` pass.
- Every screen at 1440, 1150 and 375 px, light and dark, with and without reduced motion: no console errors, no sideways scroll.
- Not yet checked: a real phone, Safari, Firefox, a screen reader.
