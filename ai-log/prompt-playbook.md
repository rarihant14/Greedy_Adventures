# Prompt playbook

These are the prompts I would write on purpose, once I know what I want, instead of typing a rough line and fixing the result. They are reusable templates and are not the log: what I really sent, in order, is in `prompts.md`.

Each one says what I want, what I already know, the limits, and how I will check it.

---

## 1. Plan before building
**Use when:** starting a feature that touches more than one file.

> I want to add [feature] to the booking assistant. Read `CLAUDE.md` and the files you would change first.
> Before writing code, give me a plan in 5 lines or fewer: which files change, in what order (data, then API or tool, then UI), and how we will check it works.
> Do not start building until I say go. If something in the brief or the data is unclear, ask one question rather than guessing.

## 2. Pull data from the real site
**Use when:** a package, price or policy is missing from the JSON.

> The assistant must answer only from Greedy Adventures' own information. Fetch [page on greedyadventures.com] and add what it says to `src/data/greedy-adventures.json`, using the same fields as the other packages.
> Use only pages on greedyadventures.com. Do not use reseller sites like Expedia or Trip.com. If the page does not state something, leave the field empty and tell me; do not fill it in.
> Show me the diff to the JSON and list anything you could not find.

## 3. Match the site's look
**Use when:** a component looks generic or off-brand.

> Make [component] match greedyadventures.com. Use only the tokens at the top of `globals.css` (`#111`, `#fff`, `#f3f4f6`, `#e7e7e7`, `#2f7fe0`, `#0fa36b`; Inter and League Gothic).
> Hard bans: orange, violet, gradients, sparkle icons, default chat styling. No new colours.
> Check it at 375px wide as well as desktop, and tell me what you changed.

## 4. Add or change a tool
**Use when:** the assistant needs a new card or behaviour.

> Add a tool called [name] that [does what]. Follow the pattern of the existing four in `route.ts`: zod `inputSchema`, and an `execute` that only returns data and saves nothing.
> Add one line to the system prompt saying exactly when to call it, render its result in `Chat.tsx`, and add a row to the tool table in `CLAUDE.md`.
> Then show me three chat messages I can type to prove it works, and one that should make it hand off to a human instead.

## 5. Prove the booking flow works
**Use when:** after any change to booking, chat or the bookings page.

> Walk the whole booking flow and report what you actually ran. Do not say it works unless you ran it.
> 1) Ask the assistant to book [package]. 2) Fill the card and press Review. 3) Confirm that nothing is saved yet. 4) Press Confirm. 5) Check the booking is in `/bookings` and the widget's Bookings tab. 6) Cancel it and check both update.
> Also try a past date, an empty name and a too-short phone number. Tell me what each one does, and fix anything that fails quietly.

## 6. Make sure it refuses to guess
**Use when:** before submitting, and after editing the system prompt.

> Test that the assistant stays inside our data. Ask it: the weight limit in Dubai, whether a 16-year-old can jump, the price of a jump in Indonesia, whether it can arrange a private plane, and something unrelated to skydiving.
> For each, tell me what it answered and whether that is supported by `greedy-adventures.json`. Anything it invented, fix in the system prompt and run it again.

## 7. Get ready to change something live
**Use when:** the day before the 30-minute call.

> I will be asked to make one small change live. Suggest five realistic ones (a card layout, a new tool, a copy change, a new tab, a new field in the data) and, for each, the exact files I would touch and how long it should take.
> Then quiz me: ask me one question at a time about how the chat route, the booking store and the data file fit together, and tell me where my answer is wrong.

## 8. Final check before I push
**Use when:** just before submitting.

> Audit the repo as if you were the reviewer. Check: no API keys anywhere (`grep -rnE "gsk_[A-Za-z0-9]{20,}" . --exclude-dir=node_modules --exclude-dir=.next`, and look in `ai-log/`), `.env*` is gitignored, `ai-log/prompts.md` has every prompt in order, the README's run steps work from a clean clone, and `CLAUDE.md` matches the code.
> Give me a short list of problems, worst first. Do not fix anything until I have read it.
