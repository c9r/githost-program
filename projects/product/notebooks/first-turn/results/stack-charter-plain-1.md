# Charter: Next.js SaaS Starter (Supabase · tRPC · Stripe · Vercel)

Every agent reads this at the start of every session. If this charter and your own judgment disagree, follow the charter and record the disagreement in `NOTES.md` under **Open questions**.

## 1. What we were asked for

The requester's full message:

> "Next.js app with Supabase and Tailwind, tRPC, auth, and Stripe for subscriptions. Dark mode. Deploy on Vercel."

That is the whole brief. **It does not say what the app does.** So we are building a production-quality **subscription SaaS foundation**. Someone should be able to drop a real product into it. We are not inventing a product.

## 2. Goal and definition of done

The work is done when all of these are true and verified:

1. **App:** Next.js (App Router, TypeScript strict), Tailwind CSS, and tRPC v11 with React Query and end-to-end types.
2. **Auth (Supabase Auth):**
   - Email/password sign-up and sign-in, plus a magic link.
   - Sign out, password reset, and protected routes enforced by middleware.
   - Server-side session handling via `@supabase/ssr`.
   - OAuth providers are wired but turned off by default.
3. **Database (Supabase Postgres):**
   - Migrations live in `supabase/migrations/`.
   - Row Level Security is on for every table.
   - Minimum tables: `profiles`, `customers` (user ↔ Stripe customer), `subscriptions`, plus `prices`/`products` if they are synced from Stripe.
4. **Stripe subscriptions:**
   - Pricing page.
   - Checkout Session for sign-up.
   - Customer Portal for managing or cancelling.
   - A webhook route with signature verification that syncs subscription state into Supabase.
   - A `requireActiveSubscription` guard (tRPC middleware) and one example gated page.
5. **Dark mode:**
   - Uses system preference by default, with a manual toggle that persists.
   - No flash of the wrong theme on load (use `next-themes` or an equivalent).
   - Every page looks right in both themes.
6. **Pages:** landing, pricing, sign-in/up, dashboard (gated), account/billing, and a 404.
7. **Quality gates pass:** `typecheck`, `lint`, unit tests for the webhook handler and tRPC routers, and one Playwright smoke test (sign up → checkout in Stripe test mode → dashboard). `next build` succeeds.
8. **Deploy-ready for Vercel:**
   - `.env.example` lists every variable.
   - `README.md` gives exact setup steps: Supabase project, Stripe products and webhook, Vercel env vars.
   - The Vercel build passes locally (`vercel build`, or `next build` if the CLI isn't available).
9. **Deployed**, but **only once the requester has given approval and credentials** (see §5). Until then, "deploy-ready" counts as done for our side.

## 3. Out of scope unless the requester asks

- Any product-specific features: the actual thing users pay for.
- Teams or organizations, per-seat billing, usage-based billing, coupons UI, admin dashboard, i18n, email templates beyond Supabase defaults, analytics.
- Custom branding. Use a neutral placeholder name (`Acme`) and a clean default design that is easy to re-theme through Tailwind tokens.

If something feels necessary but isn't listed here, write it down in **Open questions** and don't build it.

## 4. Technical decisions (already made, don't relitigate)

| Area | Decision |
|---|---|
| Package manager | pnpm |
| Framework | Next.js latest stable, App Router, `src/` dir |
| Styling | Tailwind (latest stable). shadcn/ui components are allowed. |
| API | tRPC v11. Contexts: `publicProcedure`, `protectedProcedure`, `subscribedProcedure` |
| Auth/DB | Supabase via `@supabase/ssr`. Supabase CLI for local dev and migrations. |
| Validation | zod. Env vars are validated at startup, server and client separately. |
| Payments | Stripe Node SDK. Test mode only during development. Webhook at `/api/stripe/webhook` (route handler, raw body). |
| Testing | Vitest and Playwright |
| Theme | `next-themes`, class strategy |

Security rules that never bend:

- The service-role key and the Stripe secret are used **server-side only**.
- Webhooks verify signatures.
- RLS is on for every table.
- No secrets in git.

## 5. Things that need the requester. Ask, don't assume.

The requester is not watching. Batch these questions into one clear list at the top of `NOTES.md` under **Waiting on requester** and keep working on everything else.

- **What the app is for, its name, and branding.** This does not block us; we use placeholders.
- **Pricing:** plan names, prices, intervals, trial. Until then, use two placeholder tiers (Pro monthly/yearly) in Stripe **test mode**.
- **Credentials:** Supabase project URL and keys, Stripe test keys (and later live keys), Vercel access. **Never create accounts, projects, or paid resources on their behalf.**
- **Approval to deploy.**

**Never do these without explicit approval:**

- Deploy to Vercel.
- Use Stripe live mode.
- Run migrations against a remote Supabase project.
- Push to a remote git repo.
- Send anything containing the requester's personal details to any outside service.

Everything local (`supabase start`, Stripe CLI in test mode, `next build`) is fine.

## 6. Budget: $20 total for model usage

- Before each session, read the spend so far in `NOTES.md` and update it at the end.
- Stretch the budget:
  - Use smaller or cheaper models for mechanical work like boilerplate, renaming, and running tests.
  - Keep context small and read only the files you need.
  - Don't regenerate code that already works.
- **Priority order if money runs short:** auth → Stripe webhook and subscription sync → gating → dark mode → tests → polish. A working core with tests beats broad, shaky coverage.
- **At about $16 spent:** stop new feature work. Get the build green, commit, and write the handoff.
- **At $20:** stop. Make sure `NOTES.md` explains exactly what works, what doesn't, and what's next.

## 7. How we work

- `git init` at the start. Make small, working commits with clear messages. Never commit `.env*` except `.env.example`.
- **Keep the tree green.** Every session ends with typecheck, lint, and build passing, or with the failure written down in `NOTES.md` together with the error output.
- **Report truthfully:**
  - Never write that something works unless you ran it.
  - If you skipped a step, say so.
  - If something was mocked because credentials were missing, label it as mocked.
- **`NOTES.md` is the shared memory.** Keep these sections current:
  1. Status (checklist mirroring §2)
  2. Spend so far
  3. Waiting on requester
  4. Open questions
  5. Decisions log, with dates
  6. Next steps
- **Session start:** read this charter, then `NOTES.md`, then `git log -10`. Pick the highest-priority unfinished item.

## 8. When the work is finished

- If credentials and approval are present: deploy to Vercel and run the smoke test against the live URL with Stripe in test mode. Then report the URL.
- Otherwise: report that the work is deploy-ready, list the exact remaining steps for the requester (§5), and stop.
