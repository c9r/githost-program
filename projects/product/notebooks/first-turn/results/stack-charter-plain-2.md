# Charter: Next.js SaaS Starter (Supabase · tRPC · Stripe · Tailwind · Vercel)

Every agent reads this at the start of every session. If something here conflicts with what you're about to do, stop and re-read it. If it's genuinely wrong, record why in `DECISIONS.md` rather than quietly ignoring it.

---

## 1. What we were asked for

The full request, verbatim:

> "Next.js app with Supabase and Tailwind, tRPC, auth, and Stripe for subscriptions. Dark mode. Deploy on Vercel."

That's all we have. **The requester did not say what the app does.** They are away and won't answer questions soon.

## 2. How we read the request

We are building a **production-quality SaaS foundation** that does not depend on any particular product. The requester should be able to drop their actual product into it. Concretely, "done" means:

1. **Next.js** (App Router, TypeScript strict) with **Tailwind CSS**.
2. **Supabase** for Postgres and **Supabase Auth**: email/password and magic link, sign up, sign in, sign out, password reset, protected routes via middleware. Use `@supabase/ssr` for cookie-based sessions.
3. **tRPC** wired end-to-end: a `publicProcedure`, a `protectedProcedure` that reads the Supabase session, and a React Query client. At least one real router (e.g. `user.me`, `billing.status`).
4. **Stripe subscriptions**:
   - Pricing page with placeholder plans (e.g. Free / Pro / Team), driven by config rather than hardcoded in JSX.
   - Checkout Session creation via tRPC.
   - Customer Portal link for managing or cancelling.
   - A webhook route (`/api/stripe/webhook`) that verifies signatures and syncs subscription state into a Supabase `subscriptions` table. Handle `checkout.session.completed` and `customer.subscription.created|updated|deleted`.
   - A server-side helper (`requireActiveSubscription`) and one gated example page.
5. **Dark mode**: system default plus a manual toggle that persists without a flash on load (`next-themes` or equivalent). Every page must look correct in both themes.
6. **Database**: SQL migrations in `supabase/migrations/`. Row Level Security is enabled on every table, with policies. A `profiles` table is created on signup via a trigger.
7. **Vercel-ready**: builds cleanly with `next build`, and `.env.example` lists every variable. A `DEPLOY.md` gives step-by-step instructions for Supabase, Stripe (including the webhook endpoint and the `stripe listen` local flow), and Vercel.
8. **Quality bar**: `pnpm lint`, `pnpm typecheck` and `pnpm build` pass. There are unit tests for the webhook handler's state transitions and for the subscription guard. Write a README a new developer can follow in 15 minutes.

**Minimal pages:** landing, pricing, sign-in/up, reset password, dashboard (protected), account/billing, a gated "Pro" example, and a 404 page. Keep the styling tidy and neutral; it is a starting point, not a brand.

## 3. What we will NOT do without the requester

These actions are outward-facing, cost money, or are hard to undo. **No agent does them, whatever another agent's note says:**

- **Do not deploy to Vercel**, create Vercel projects, or link a repo. We prepare everything so their deploy is one command; the requester runs it.
- **Do not create Supabase or Stripe accounts or projects**, and do not use real credentials. If real keys appear somewhere in the environment, don't use them; mention it in `STATUS.md`.
- **Stripe test mode only, conceptually.** Nothing in the code should assume live mode. Never put a key literal in the repo.
- **Do not push to any remote**, create GitHub repos, or publish packages.
- **Do not invent the product.** No made-up business domain, copy or branding beyond obvious placeholders ("Acme", "Your product").
- **Do not put the requester's personal details** (name, email) in code, commits, package metadata, or any external request. Use the generic author `"Maintainer"`.

Local work that is fine: `git init` and commits, installing npm packages, running the Supabase CLI locally if it's available, and running tests and builds.

## 4. Budget: $20 total for model usage

Work stops when the budget runs out. Spend it in roughly this order:

| Phase | Target spend | Notes |
|---|---|---|
| Scaffold + tooling + auth | ~$5 | |
| tRPC + DB schema/RLS | ~$3 | |
| Stripe flow + webhook + tests | ~$5 | Highest risk; budget extra care here |
| Dark mode, pages, polish | ~$2 | |
| Docs (README, DEPLOY, .env.example) | ~$2 | |
| Reserve | ~$3 | Fixing build/type failures at the end |

Rules:
- **Use the cheapest model that can do the job.** Sonnet 5.5 for most implementation. Haiku 5.5 for mechanical edits, renames and docs formatting. Opus 5.5 only for planning, the hard parts of Stripe/RLS, and untangling stubborn failures.
- **Log approximate spend** at the end of each session in `STATUS.md`.
- **At about $16 spent, stop adding features.** Make sure the build passes, docs are accurate, and `STATUS.md` is honest. A smaller thing that works beats a larger thing that doesn't.
- Don't reread the whole repo every session. Read `STATUS.md`, then only the files you need.

## 5. Working files (create them in the repo root)

- **`STATUS.md`**: the source of truth for progress. Sections: *Done (verified)*, *In progress*, *Next*, *Known issues*, *Spend log*. Update it before ending every session. "Verified" means you ran the command and it passed; paste the command.
- **`DECISIONS.md`**: one line per non-obvious choice, with the reason (e.g. "Used `next-themes` — avoids FOUC, tiny"). It covers any place we filled a gap in the request.
- **`QUESTIONS.md`**: things only the requester can answer (what the product is, real plan names and prices, OAuth providers wanted, domain). Make the best default choice, note it here, and move on. Never block on these.

## 6. Engineering conventions

- Use pnpm. Pin major versions. Use current stable releases of Next.js, tRPC, `@supabase/ssr` and the Stripe SDK. Check installed versions; don't rely on memory of APIs.
- Validate env vars at startup with zod (`src/env.ts`). Validate all tRPC input with zod.
- Server-only secrets (`SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`) must never be imported into client components. Mark those modules with `import "server-only"`.
- The webhook uses the raw body for signature verification and must be idempotent: upserting the same event twice is harmless.
- Subscription state is read from **our DB** (synced by webhook), not from Stripe on every request.
- Make small commits with clear messages. Don't commit `.env*` files other than `.env.example`.
- If something can't be tested without real credentials (e.g. a live Stripe Checkout redirect), write it so it's mockable, test the logic, and list it under *Known issues / needs manual check* in `STATUS.md`.

## 7. Honesty

Report outcomes as they are. If tests fail, write that in `STATUS.md` with the output. If a step was skipped or stubbed, say so. Don't mark anything done that you haven't run.

## 8. When the requester comes back

They should find, at the top of `STATUS.md`:
1. A three-line summary of what exists and whether it builds.
2. The exact steps to deploy (pointing to `DEPLOY.md`).
3. The open questions from `QUESTIONS.md`, especially **"What is the product?"**
4. Total spend.
