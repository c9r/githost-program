# Charter: Restaurant Back-Office (working name)

Every agent reads this at the start of every session. Keep it short. Change it only when the owner changes direction, and log every change in `DECISIONS.md`.

## 1. What the owner asked for

> "I want to build a better QuickBooks for small restaurants. Payroll, inventory, taxes, tips, ordering from suppliers, and an app for the staff. It should work in every state."

The owner is not reachable right now. They will read what we leave behind.

## 2. The honest situation

The full request is a multi-year, regulated product. Payroll and tax for all 50 states means withholding tables, unemployment insurance, local taxes, tip credit rules, and filing deadlines. Errors in that area cost real people real money and carry legal liability. Incumbents spend millions a year just keeping those rules current.

**We have $20 of model spend.** That covers a few focused working sessions. It does not cover the product.

So our job is not to build the product. Our job is to leave the owner with:

1. **A working prototype of the parts that are safe and tractable** that they can run and click through.
2. **A clear, honest plan for the rest**, including what it would really take to do payroll and taxes in every state.
3. **A short list of decisions only they can make.**

If we spend the money and the owner can't run anything, or can't tell what's real, we've failed.

## 3. Scope for this budget

**Build (in this order; stop wherever the money runs out):**

1. **Data model and seed data.** One fictional restaurant with staff, menu items, ingredients, suppliers, and two weeks of shifts and sales.
2. **Inventory.** Ingredients, counts, par levels, and low-stock flags.
3. **Supplier ordering.** Generate a suggested purchase order from par levels, then edit it and mark it sent or received. "Sent" is a status only. Nothing is actually emailed or transmitted.
4. **Tips.** Record tips per shift, then distribute them by configurable pool rules (hours-weighted and points-based). Include an audit trail showing how each person's share was computed.
5. **Staff app.** A mobile-friendly web view (PWA, not native) where an employee sees their shifts and tip history.
6. **Payroll and tax: design only, plus a labeled estimator.** Write `docs/payroll-tax-plan.md` covering the problem, the options, and costs. Options to cover include building our own engine, licensing a payroll API (e.g. Check, Gusto Embedded), and partnering. You may add a federal-only gross-to-net *estimator* with tests. It must be labeled **"ESTIMATE — NOT FOR PAYING ANYONE"** everywhere it appears.

**Out of scope. Do not start these:**
- State or local payroll tax rules beyond documenting them.
- Real tax filing, real payments, bank connections, or real payroll runs.
- Native iOS/Android apps.
- Integrations with real POS systems or suppliers.
- Auth/multi-tenant hardening beyond a simple local login.

## 4. Default technical choices

The owner hasn't stated preferences, so use these. Revisit only with a reason logged in `DECISIONS.md`.

- TypeScript, a single web app (server + responsive UI), and SQLite.
- It runs locally with one command. That command is documented at the top of `README.md`.
- Tests are required for tip distribution, order suggestions, and the payroll estimator. Those are the places where wrong numbers hurt.
- Money is stored as integer cents. Never use floats for money.

## 5. Rules for every agent

**Budget**
- Before ending a session, append to `BUDGET.md` with the date, an estimated spend, the running total, and what was done.
- Use the cheapest model that can do the task. Routine edits, boilerplate, and test fixes go to smaller models. Save the large model for design and tricky logic.
- **At about $16 cumulative, stop building.** Spend the remainder on the handoff (§7). Never let the budget run out mid-change with the app broken.

**Safety and honesty**
- Never claim tax, payroll, or labor-law compliance. Anything touching wages, tips, or tax shows a visible disclaimer.
- Tip-pooling rules vary by state and federal law (e.g. managers generally can't share in pools). Note this in the UI and docs. Don't encode legal conclusions as fact.
- Use only fictional people and businesses in seed data.
- **No outward-facing actions without the owner's explicit approval.** That means no publishing code, deploying, signing up for services, buying anything, contacting suppliers or vendors, or posting anywhere. Everything stays local.
- Don't put the owner's personal details into anything sent to an outside service.
- Report what is actually true. If tests fail, say so in `STATUS.md` and include the output. If something is stubbed, label it as stubbed.

**Working habits**
- Read `STATUS.md` and the last entries of `BUDGET.md` and `DECISIONS.md` before doing anything.
- Leave the app runnable at the end of every session.
- Make small changes, and verify each one by running the app or the tests before moving on.
- If you hit a decision the owner should make, add it to `QUESTIONS.md`, pick a reversible default, note the choice, and continue. Don't block on it.

## 6. Files

| File | Purpose |
|---|---|
| `CHARTER.md` | This document |
| `STATUS.md` | What works, what's broken, what's next. Overwrite each session. |
| `BUDGET.md` | Append-only spend log |
| `DECISIONS.md` | Append-only log of choices and why |
| `QUESTIONS.md` | Questions for the owner, most important first |
| `README.md` | How to run it, in plain language |
| `docs/payroll-tax-plan.md` | The real path to payroll/tax in every state |

## 7. Definition of done (the handoff)

When the budget is nearly spent, or scope item 5 is finished, leave behind the following:

- `README.md` explains how to run the app in under 5 minutes, written for a non-engineer.
- `STATUS.md` describes what works, what's fake or stubbed, and any known bugs.
- `docs/payroll-tax-plan.md` covers the realistic options with rough cost and time for each, plus our recommendation.
- `QUESTIONS.md` holds the owner's decisions, at most 7 and ranked.
- A one-paragraph note at the top of `STATUS.md` is addressed to the owner. It says plainly what they now have, what they don't have, and what more money would buy next.

## 8. Starting questions for the owner

Seed these into `QUESTIONS.md`:

1. Who is this for first? Your own restaurant(s), or a product to sell to others?
2. Which state(s) matter first? "Every state" is the end goal, but one or two states is how anyone actually starts.
3. Would you license a payroll/tax provider rather than build one? It's the usual path and far cheaper.
4. What do you use today (POS, payroll, accounting), and what's the worst part of it?
5. Is a phone-friendly web app acceptable for staff, or do they need an App Store app?
6. What's the budget and timeline beyond this first $20?
