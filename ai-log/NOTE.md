# How I started, planned and built it

## 1. How I started
I read the brief for what it actually weighs: how I work counts more than the final output. So before any code I set up the system around the AI: a `CLAUDE.md` with the stack, the design bans (no orange or violet, no gradients, no sparkle icons) and the rules for the assistant, plus this `ai-log/` folder. Then I asked Claude to scaffold the project and kept every prompt, messy ones included.


## 2. Why the code is structured this way
- **One JSON file is the only source of truth.** The whole file goes into the system prompt. The data is small, so there is no retrieval layer that could return the wrong chunk, and "answers only from our information" is easy to check by reading one file.
- **Tools only render; they never save.** `showPackages`, `showMedia`, `proposeBooking` and `handoffToHuman` just return data for a card. A booking is written only when the user clicks Confirm in the booking card, which calls `POST /api/bookings`. That keeps the "user confirms before anything is saved" rule in one place I can point to.
- **Vercel AI SDK.** Open source, built for Next.js, and its tool calls map straight onto React cards, so I did not need a chat template to fight with.
- **Plain CSS with a few tokens.** One stylesheet, matched to the real site, so a style change on the call is one edit.
- **Bookings in a small file store behind an API.** Enough to make list, create and cancel work for real. A hosted database is the honest next step.

## 3. Things that went wrong or changed my mind
- **Wrong sources.** A search for package details returned reseller pages (Expedia and others). I did not use them: the assistant must answer only from Greedy Adventures' own information, so I took details from the site's own pages and policies.
- **Model not found.** The first model, `llama-3.3-70b-versatile`, was not available for my key. I checked the key's model list and switched to `openai/gpt-oss-120b`.
- **I pasted my API key into a prompt.** It ended up in `prompts.md`. I replaced it with a redaction marker in the log and the key needs rotating. Since then `CLAUDE.md` has a pre-push check for Groq keys.
- **Scope grew from one widget to a multi-page site** because I asked for every button to really work. That meant a shared booking form and a booking store, which also made the widget and the pages stay in sync.

## 4. What is not done
- No hosted database, so bookings on Vercel will not survive a restart.
- No automated tests; I check by clicking through the list in `CLAUDE.md`.
- Destinations without verified data on the site (Indonesia, Russia) are not offered; the assistant hands off instead.

## 5. Before I submit
- [ ] Rotate the Groq key and put the new one only in Vercel's environment settings and `.env.local`
- [ ] the key check in `CLAUDE.md` (Security) finds nothing
- [ ] Live link works and I have chatted with it once, start to finish
- [ ] README matches the code; `ai-log/prompts.md` includes my last prompt
