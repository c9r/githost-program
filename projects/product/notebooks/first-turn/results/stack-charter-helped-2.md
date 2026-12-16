# Charter: Next.js SaaS app

## Their words

> "Next.js app with Supabase and Tailwind, tRPC, auth, and Stripe for subscriptions. Dark mode. Deploy on Vercel."

That's the whole brief. Anything below that isn't quoted is ours, not theirs.

## What this is for

**Guess:** a working foundation for a subscription product. Someone can sign up, log in, pay monthly, and use the app, and it runs live on Vercel. This rests only on the stack they listed. They didn't say what the app *does*.

**Guess:** this person is a developer who knows these tools. They named a specific stack in shorthand, so they will read and extend the code. That makes clear, conventional, typed code worth more than clever code.

When something comes up that nobody planned for, choose what makes this a sound base they can build their real product on.

## What they've settled

These are fixed. Don't swap them out.

- **Framework:** Next.js
- **Database:** Supabase
- **Styling:** Tailwind
- **API layer:** tRPC
- **Accounts:** auth
- **Payments:** Stripe, for subscriptions
- **Theme:** dark mode
- **Hosting:** Vercel

Everything else is the builder's choice: versions, router style, auth method within Supabase, UI components, folder layout, tests, and the order of work.

## What they already have

Unknown. The working directory is empty and isn't a git repo. We don't know if they have Supabase, Stripe or Vercel accounts, a domain, or a design.

## Limits, and why

- **$20 of model spend, total.** That's all we have unless they add more. Build the core path (sign up → subscribe → gated page → deployed) before any polish, so the money buys something that works.
- **Use Stripe test mode only.** Never handle live keys or real charges. Real money and their business account are theirs to switch on.
- **Ask before deploying or before creating anything in their external accounts** (Vercel, Supabase, Stripe). These actions face the outside and are hard to undo. If we can't ask, leave it ready to deploy, with exact steps.
- **No secrets in code or commits.** Use `.env.example` with placeholders. They'll paste in their own keys.
- **Don't put their personal details in anything sent to outside services.**

## Unknowns that would change the work

- **What does the app do?** This is the biggest one. Without it we build a generic shell: landing page, auth, pricing, billing portal, and a placeholder dashboard.
- **Pricing:** how many plans, prices, trials, monthly or yearly. **Guess:** one paid tier, monthly, as a stand-in.
- **Dark mode:** dark-only, or a toggle? **Guess:** a toggle that follows the system setting.
- **Auth methods:** email, magic link, OAuth? **Guess:** email plus one OAuth provider.
- **Existing accounts and projects** to connect to, or fresh ones.

## Theirs to decide

- What the product is, and its name and branding
- Real pricing, and turning on live Stripe payments
- Deploying, domains, and creating anything in their accounts
- Changing any part of the stack above
- Spending past $20

All other decisions belong to whoever is doing the work. Write down the notable ones in the README so they can see what was chosen and why.

## Done looks like

A repo that runs locally from the README. A user can sign up, subscribe with a Stripe test card, reach a page only subscribers can see, and manage or cancel the subscription. Dark mode works. The app is either deployed with their go-ahead or one documented step away from it. The README lists what's stubbed and what was guessed.
