# Dubai Welcome

The resident app from the Dubai Welcome brand kit: Today, Chat, Calendar and Vault, in light and dark.

```bash
cd web
npm install
npm run dev        # http://localhost:3000
```

## What's here

| Route       | Screen (brand kit page)                                                         |
| ----------- | ------------------------------------------------------------------------------- |
| `/`         | Today: the next deadline and the rest of the week (11, 17)                       |
| `/chat`     | Ask about saved documents; "Read source" opens the original letter (12, 15)      |
| `/calendar` | Month view in Dubai time; pick a day to see what's due (13). `?date=2027-05-12`  |
| `/vault`    | Saved letters and notes with search; pick one to read it (14, 16). `?doc=<id>`   |

- **Brand tokens** live in `src/app/globals.css` (Warm White / Dark Teal canvases, Honey Cream for the current tab, Soft Amber for actions, Burnt Orange for the quoted line).
- **Theme**: the sidebar toggle saves the choice in `localStorage`; with no saved choice the app follows the system setting.
- **Fonts**: Manrope for everything, Noto Sans Arabic for anything marked `lang="ar"`.
- **Logo**: `src/components/Mark.tsx` is the folded-palm mark traced from the brand kit.

## Demo data

Everything in `src/lib/data.ts` is invented for the prototype, and the clock is fixed to Monday 10 May 2027 (`TODAY`) so the screens match the brand kit.

`src/lib/assistant.ts` is a stand-in for the agent. It only searches the saved documents and answers in the brand voice: a date with where it came from, a choice when two documents match, and a "Do you remember who sent it?" when none do. Swap `answer()` for a call to the real backend.
