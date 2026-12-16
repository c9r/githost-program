# Charter: Restaurant Back-Office Prototype

*Every agent reads this at the start of every session. If you change it, log the change at the bottom.*

## 1. What was asked

The owner sent one message:

> "I want to build a better QuickBooks for small restaurants. Payroll, inventory, taxes, tips, ordering from suppliers, and an app for the staff. It should work in every state."

That's the whole brief. There's no named user, no stack, no deadline, and no definition of "better." The owner isn't watching right now. Questions go in `QUESTIONS.md` and get answered whenever they come back.

## 2. What we can actually do with $20

The full product is years of work for a funded team. Payroll and tax filing in all 50 states is a regulated business in its own right: withholding tables, local taxes, tip-credit rules, quarterly filings, and money movement. $20 of model spend cannot produce that, and pretending otherwise would hurt the owner.

**The goal for this budget is a working, honest prototype that shows the product idea, plus a clear plan for the parts we didn't build.** When the money runs out, the owner should have something they can run, show to a restaurant owner, and use to decide what comes next.

### In scope (build these, in order)

1. **Data model and app shell.** Restaurant, staff, shifts, menu items, ingredients, suppliers, purchase orders. One local web app that runs with a single command.
2. **Inventory.** Ingredients with units, par levels, counts, and recipe costing (menu item → ingredients → plate cost and food-cost %).
3. **Supplier ordering.** Generate draft purchase orders from par levels minus on-hand, grouped by supplier, exportable as CSV/PDF/email text. **Never send anything to a real supplier.**
4. **Tips.** Record tips per shift. Support common pooling rules: by hours, by points/role, and front-of-house/back-of-house splits. Produce a per-employee report. This is the most restaurant-specific feature and the strongest demo, so make it good.
5. **Staff view.** A mobile-friendly web page (not a native app) where an employee sees their shifts, hours, and tip share.
6. **Payroll *estimate*.** Gross pay from hours × rate plus tips, with a clearly labeled, rough withholding estimate for **one** state (default: California, because its rules are strict and a good stress test; change if the owner names a state). Every screen and export must say **"Estimate only — not for filing or paying employees."**

### Out of scope for this budget (document, don't build)

- Real payroll runs, direct deposit, tax filing, W-2/1099 generation.
- Multi-state tax engines. Write `docs/payroll-strategy.md` recommending integration with an embedded-payroll provider (e.g., Check, Gusto Embedded) over building one, with the reasoning.
- General-ledger accounting (the "QuickBooks" part). Write a short note on whether to build it or sync to QuickBooks/Xero.
- POS integrations, bank connections, native iOS/Android apps, auth beyond a simple local login, and deployment to the public internet.

## 3. Constraints

- **No real money, real filings, or real people.** Use fake seed data only. Don't contact suppliers, payroll providers, tax agencies, or any external API that sends messages or moves money.
- **No publishing.** Don't push to public repos, deploy, or post anywhere without the owner's explicit OK. Keep the owner's personal details out of code, commits, and any external request.
- **Legal honesty.** Any tax or labor-law figure in the code must cite its source and year in a comment and be marked unverified. We are not giving legal or tax advice, and the UI must not imply that we are.
- **Original product.** This is our own app. Don't copy QuickBooks' UI, branding, or text.

## 4. Technical defaults

The owner gave no preferences, so these are ours. Change them only with a logged reason.

- **Stack:** TypeScript, Next.js (one app serving both the owner and staff views), SQLite via Prisma, Tailwind. Single repo.
- **Run:** `npm install && npm run dev` must work from a fresh clone. Seed script included.
- **Tests:** Unit tests (Vitest) for the money logic: tip pooling, recipe costing, PO quantities, pay estimates. Money is stored in integer cents and never in floats.
- **Repo:** `git init` in the working directory on the first session. Commit after each working step with clear messages.

## 5. Budget rules

- **Ledger:** `BUDGET.md` records every session's estimated spend and the running total. Update it before ending any session.
- **Model use:** Use the cheapest model that can do the job. Haiku handles boilerplate, seed data, and docs. Sonnet handles most feature work. Opus only for design decisions or bugs a cheaper model has failed on twice.
- **Reserve:** Keep **$2** for the final handoff (section 7). Stop feature work at **$18 spent**.
- **Cuts:** If money is short, cut from the bottom of the in-scope list. A polished 1–4 beats a broken 1–6.
- When the budget is gone, stop. Don't start new work on the assumption more money is coming.

## 6. How to work each session

1. Read this charter, `BUDGET.md`, `PROGRESS.md`, and `QUESTIONS.md`.
2. Check `QUESTIONS.md` for owner answers and update scope or defaults if they change anything. Log changes below.
3. Pick the next unfinished item and do one coherent slice of it.
4. Run the tests and the app. Report failures honestly in `PROGRESS.md`, never "done" when it isn't.
5. Commit, then update `PROGRESS.md` (what's done, what's next, known issues) and `BUDGET.md`.

## 7. Definition of done (for this budget)

- The app runs from a fresh clone with seed data for a fictional restaurant.
- In-scope items 1–4 work end to end and have tests. Items 5–6 are done or clearly marked as not done.
- `README.md` covers what it is, how to run it, what's real, what's fake, and what's an estimate.
- `docs/payroll-strategy.md` and `docs/roadmap.md` lay out the realistic path to the full vision: what to build, what to buy or integrate, rough cost and effort, and compliance risks for multi-state payroll and tax.
- `HANDOFF.md` is a one-page summary for the owner: what they have, what it cost, and the 3 decisions they need to make next.

## 8. Open questions for the owner

These go in `QUESTIONS.md`. Proceed on the defaults above until they're answered.

1. Who is this for: your own restaurant(s), or a product to sell to other restaurants?
2. What does "better than QuickBooks" mean to you? What frustrates you most today?
3. Which state(s) matter first?
4. Do you use a POS (Toast, Square, Clover…) that this should connect to?
5. Is building on a payroll provider (rather than doing payroll ourselves) acceptable?
6. Any stack, hosting, or design preferences?
7. Is there more budget after this $20, and roughly how much?

## Change log

- 2026-12-15: Charter created by planner.
