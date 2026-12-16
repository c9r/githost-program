# Charter: SaaS app on Next.js / Supabase / Stripe

## What they asked for

> "Next.js app with Supabase and Tailwind, tRPC, auth, and Stripe for subscriptions. Dark mode. Deploy on Vercel."

That message is everything we know. Anything below that isn't a quote is our reading of it.

## What this is for

**Guess:** they want a working foundation for a subscription product: a SaaS starter where someone can sign up, sign in, pay for a plan, and reach parts of the app that only paying users can see. The bare stack list rests on this guess. There is no product idea, no features, and no audience, which suggests they want the plumbing done so they can build their own idea on top.

So the end result should be a codebase **they can read, own and extend**. Choose clear code over clever code, and leave as little in it that they would have to rip out as possible. If you have to choose between more features and plumbing that is solid and easy to understand, choose the plumbing.

**Who it's for:** the person who sent the message, who is probably a developer since they named the stack themselves. Their end users are unknown.

## What's settled (their words, not ours to change)

- **Next.js**
- **Supabase**
- **Tailwind** for styling
- **tRPC** for the API layer
- **Auth.** They didn't name a provider. *Guess:* Supabase Auth, because Supabase is already in the stack. Using a different provider would need a reason.
- **Stripe for subscriptions** (recurring billing, not one-off payments)
- **Dark mode**
- **Deploy on Vercel**

Don't swap any of these for something you like better. Inside the stack, choices such as versions, folder layout, component library, ORM or no ORM, and the light/dark toggle versus following the system setting belong to whoever does the work. Use current stable versions and write down what you chose.

## Limits, and why

- **Budget is $20 of model spend.** Stop when it runs out. Reason: that's what was given. Spend it on a working core first: auth, a subscription, a gated page, a deploy. Spend nothing on polish until that core works.
- **Stripe stays in test mode.** Never touch live keys and never create live products or prices. Reason: real money and their real account.
- **No secrets in the repo.** Use `.env.example` with placeholder names only. Reason: they may push this repo to a public place.
- **Don't create accounts, projects, or deployments in their name, and don't publish anything** (Vercel, Supabase, Stripe, GitHub) without their say-so. Reason: these act outwardly as them and are hard to undo. Make everything *ready* to deploy and write down the exact steps.
- **Don't send their personal details to outside services.**

## What they already have

Unknown. We have seen no existing repo, accounts, or keys. Assume we are starting from an empty directory.

## Open questions that would change the work

- What is the product? Right now we are building a generic shell.
- Do they already have Supabase, Stripe and Vercel accounts and keys? Without them, nothing can run end to end.
- Which auth methods do they want: email/password, magic link, OAuth (which providers)?
- How many plans, at what prices, and is there a free tier or trial?
- Is this a template to reuse, or the start of one specific product?

## Theirs to decide

- Anything involving real money, live Stripe, or pricing
- Creating or linking their accounts, domains, and the actual deploy
- What the product is
- Changing anything in the stack they named

Everything else is up to whoever is doing the work. When you make a guess, write it down here or in the README, so they can see it and reverse it.

## Done looks like

A repo that runs locally once they fill in the env vars. In it, a user can sign up and sign in, subscribe in Stripe test mode (webhook included), and see a page only subscribers can reach. Dark mode works. The README says how to set up Supabase, Stripe and Vercel and how to deploy.
