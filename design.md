# Rise design rules

The app is called **rise by yoga with lisa rose** (`Wordmark`). Legal pages, billing terms and emails keep
"Yoga with Lisa Rose", the business name.

Source of truth for how this app looks. It follows the approved Rise app mockup and replaces the
older yogawithlisa.ai design (Playfair Display, Inter, black pill buttons), which is retired.

**Feel:** calm, warm, minimal, like morning practice. Mostly white, lots of space, one idea per
screen. It should read as an app, not a website.

## Colors (tokens in `nextjs/src/app/globals.css`)
| Token | Hex | Use |
|---|---|---|
| white | #FFFFFF | App screen background |
| `--paper` | #F8F4EF | Quiet cards |
| `--espresso` | #3E2A20 | Text, main buttons, selected chips |
| `--burgundy` | #7A2E3A | Hero card, active tab |
| `--evergreen` | #253E3F | Second hero card |
| `--wild-rose` | #CDA6A1 | Secondary button, petals |
| `--blush` | #F3E1DE | Soft cards, avatar, badges |
| `--latte` / `--mocha` | #D9BB9E / #8A5E45 | Small labels on dark / on light |
| `--chip` | #F4EEE8 | Unselected chips |

## Type
- Space Grotesk Light for text. Screen and section headlines are lowercase.
- Class names, buttons and rows use normal capitals, weight 500.
- IBM Plex Mono, uppercase, only for tiny labels (`.tag`). Use it for facts such as
  "yin · 12 min". No numbered section labels ("01 · library").

## Pieces (`.rise-*` in globals.css, components in `nextjs/src/components/rise/`)
- `AppShell`: wraps tab screens. Phones get bottom tabs and no top bar; larger screens keep the nav.
- `TabBar`: Home, Classes, Retreats, Community, Profile.
- `AuthShell`: sign in and join.
- `TalkToRise`: Home's chat (MindShift). What the guide looks up shows as cards that open real screens.
- `StreakCard`, `LogPracticeForm`, `BreathSheet`: streak, logging and box breathing.
- `Sheet`: bottom sheet for forms, comments and menus.
- `.rise-card` 28px corners, `.rise-row` 22px, `.rise-btn` 18px, `.rise-chip` 14px.
- `.rise-glass`: dark see-through panel for words over art or photos.
- `Art`: sun, rose, rose-blush, sprout, drops, breath. Reuse them; don't redraw.

## Where facts live
- Retreats: `nextjs/src/data/retreats.ts` (Bali details) and `events.ts` (dates and links).
- In-person classes: `nextjs/src/data/schedule.ts`.

## Rules
- Never show data the app doesn't have. No sleep or heart rate until a device is really connected.
- Lisa's own photos and video, or the art set. No stock photos and no AI-generated people.
- Tap targets are at least 44px. Every list has loading, empty and error states.
- Greeting: "hello, beautiful." Community members are "wild roses".
- No em dashes in anything people read.
- Never commit straight to `main`; it deploys to the live site.
