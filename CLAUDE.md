# Greedy Adventures booking assistant

A multi-page copy of greedyadventures.com with an AI chat widget that helps a first-time skydiver compare packages, watch jump videos and request a booking. Built for the Greedy Adventures take-home; how I work counts as much as the result.

## How to work in this repo (follow in order)

1. **Read first.** Read this file and the files you are about to change. Do not edit from memory.
2. **Plan in 3 to 5 lines.** Say what changes, which files, and how you will check it. For anything bigger than one file, wait for a yes.
3. **Change in this order:** data (`src/data/greedy-adventures.json` and its types in `src/lib/data.ts`), then the API or tool, then the UI.
4. **Verify before saying done:** `npx tsc --noEmit`, then `npm run build`, then click through the flows in "Definition of done". Report what you actually ran, and what you could not run.
5. **Log it.** Append my prompt to `ai-log/prompts.md` word for word. If a decision changed, add a line to `ai-log/NOTE.md`.
6. **Commit small.** One idea per commit, message as `area: what and why`.

## Stack
Next.js (App Router, TypeScript) on Vercel. Vercel AI SDK (`ai`, `@ai-sdk/react`) with Groq `openai/gpt-oss-120b` through `@ai-sdk/groq`. No UI kit. One stylesheet, `src/app/globals.css`, using Inter and League Gothic.

## Architecture
- **Source of truth:** `src/data/greedy-adventures.json`, typed by `src/lib/data.ts`. The whole file is injected into the system prompt in `src/app/api/chat/route.ts`, so there is no retrieval step to get wrong.
- **Pages:** `/` (home, destination cards, reels), `/experiences` (All / Tandem / Courses / Videos & Photos), `/packages/[id]` (detail tabs and booking sidebar), `/bookings` (All / Active / Cancelled, with cancel), `/policies` (Safety / Weather / Cancellations / Payment).
- **Chat widget:** `src/components/Chat.tsx`, four tabs (Chat, Packages, Media, Bookings). Other components talk to it with the events `ga:open-chat` and `ga:booking-updated`.
- **Bookings:** `src/lib/bookings.ts` behind `/api/bookings` (`GET` list, `POST` create, `PATCH` cancel). Saved to `.bookings.json` (gitignored), with an in-memory fallback on read-only hosts.

## Tool contract
| Tool | Shows | Saves anything? |
|---|---|---|
| `showPackages` (1 to 3 ids) | package cards with photo, price, inclusions | no |
| `showMedia` (1 to 4 ids) | photos and videos inline | no |
| `proposeBooking` (package id) | booking card: tier, date, name, WhatsApp | no |
| `handoffToHuman` (reason) | contact card for a real person | no |

Only `POST /api/bookings`, fired by the user's own **Confirm request** click in `BookingForm.tsx`, writes a booking. A tool must never do that.

## Rules
- **Grounded answers only.** If the data does not say, the assistant says it is not sure and calls `handoffToHuman`. Never invent a price, weight, age, date or policy. Never use third-party reseller pages (Expedia and similar) as data.
- **Medical and weight questions:** quote the policy, then say the Operator has the final say.
- **Design:** match the real site. Tokens: `#111`, `#fff`, `#f3f4f6`, `#e7e7e7`, `#2f7fe0`, `#0fa36b`. No orange, no violet, no gradients, no sparkle icons, no default chat template.
- **Nothing fake.** Every button, link, tab, video and booking action works end to end. No dead demo controls.
- **Keep it small and plain** so one change can be made live on the review call.

## Common tasks
- **Add a package:** copy an existing object in `packages`, change every field, add its media to `media`. Then add any new media ids to the id list in the system prompt in `route.ts`, or the assistant will not know to show them.
- **Add a tool:** write it in `route.ts` with a zod `inputSchema`, add a line to the system prompt saying when to call it, render its output in `Chat.tsx`, add a row to the table above.
- **Change the look:** edit the tokens at the top of `globals.css` first; component styles should only use those variables.
- **Change the model:** edit the one `groq("...")` line in `route.ts`, and check the id exists for the key at `https://api.groq.com/openai/v1/models`.

## Definition of done
- [ ] `npx tsc --noEmit` and `npm run build` pass
- [ ] Ask the assistant for packages, a video, a policy, something not in the data (it hands off), then book one and confirm it
- [ ] The booking appears in `/bookings` and in the widget's Bookings tab; cancelling it updates both
- [ ] Past dates and empty fields are rejected with a clear message
- [ ] Works on a phone-width screen
- [ ] `ai-log/` is up to date and README still matches the code

## Security
- The Groq key lives only in `.env.local`. Never paste a key into a prompt, a log or a commit.
- Before every push: `grep -rnE "gsk_[A-Za-z0-9]{20,}" . --exclude-dir=node_modules --exclude-dir=.next` must return nothing.
