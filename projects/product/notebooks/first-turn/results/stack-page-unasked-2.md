**Got it: a subscription SaaS starter**

Your message names the stack but not what the app does, so I'm building a **working foundation** you can put any product on:

- **Next.js** (App Router, TypeScript) + **Tailwind**
- **Dark mode** with a toggle, following your system setting by default
- **Supabase** for the database and auth (email + password, plus magic link)
- **tRPC** for typed API calls, with public and logged-in-only routes
- **Stripe subscriptions**: a pricing page, checkout, customer portal, and a webhook that keeps each user's plan in sync with the database
- A **paywalled dashboard** that only paying users can reach
- **Ready for Vercel**: env var list, setup README, and build checks passing

**What I'm doing first**

Scaffolding the project and getting auth working end to end, since everything else depends on it. Then the Stripe flow, then the polish.

**What I'm assuming** (correct any of these)

- One paid plan at $10/month, plus a free tier
- Stripe runs in **test mode** only, so no real charges
- Users sign in with email only, no Google or GitHub yet
- npm, no monorepo

**What I won't do without you**

I won't deploy, create real Stripe products, or touch your Supabase or Vercel accounts. That needs your keys, and those actions are public or cost money. I'll build and test everything locally against placeholders. You'll get a short checklist that takes it live in about 10 minutes.

**Budget**

$20. I'll report what's done and what's left if I run out.

---

*One sentence back is enough. For example: "It's a habit tracker," "Add Google login," or "Two plans, $5 and $15."*
