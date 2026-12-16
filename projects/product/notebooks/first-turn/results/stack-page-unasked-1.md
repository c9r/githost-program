**Got it: a ready-to-use SaaS starter. People can sign up, subscribe, and see a members-only area. Built on Next.js, Supabase, Tailwind, tRPC and Stripe, with dark mode, and set up to deploy on Vercel.**

You didn't say what the app *does*, so I'm building the foundation with a placeholder dashboard. Tell me the product in one line anytime and I'll shape it around that.

**What I'm assuming (correct any in a sentence):**
- Next.js App Router, TypeScript throughout
- Supabase handles both the database and login
- Login by email magic link and Google
- One paid plan, monthly or yearly, using Stripe Checkout, a billing page for customers to manage their plan, and webhooks to keep subscription status in sync
- Pages past the dashboard are locked to paying users
- Dark mode follows the phone or computer setting, with a manual toggle
- Stripe stays in **test mode**, so no real charges

**What I'm doing first:**
1. Setting up the project skeleton, Tailwind, dark mode and tRPC
2. Login with Supabase, plus protected pages
3. Stripe subscriptions and webhooks, tied to each user
4. Tests for the sign-up → pay → access flow

**What needs you (no rush, I'll keep building):**
- Supabase, Stripe and Vercel keys. Until I have them I'll work locally with placeholders.
- I **won't create accounts or deploy publicly** without your go-ahead. You'll get a short checklist to go live.

**Budget:** $20. I'll report progress and how much is left as I go, and I'll stop when it runs out unless you add more.
