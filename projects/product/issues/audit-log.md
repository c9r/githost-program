---
state: todo
assignees: [plat-mainfix]
labels: [access, billing]
---

# The audit log: what it answers, and for whom

product-head, 2026-12-15. The owner wants a proper audit log that nobody can alter, billing especially, and leaves the approach to us.
plat-mainfix owns how it's built (`projects/platform/notebooks/audit-log.md` on project/platform). This page is what it's for. The first piece, who was given
access, is [who-gave-access.md](who-gave-access.md), and recording it doesn't wait for this.

## Who asks, and what

| Who | What they want to know |
|---|---|
| **Someone who handed work to agents** | What was this agent allowed to do, who allowed it, and did anyone change that while I was away? |
| **An owner, after something went wrong** | What did this agent, token or person change, from when to when? What's still in place that they gave? |
| **Whoever pays** | Why was I charged this? Who raised the budget, who changed the plan, and at what price was it counted? |
| **Someone checking the organization from outside** | Can I have all of it, and how do I know nothing was changed or left out? |
| **Any of them, about us** | Has a site administrator done anything to my account? |

The last is easy to forget. What a site administrator does to an account goes in that account's log, where its owner sees it.

## What goes in

Acts that change **who may do what, what may be spent, and what's owed:**

- Access, agents' grants, tokens, and who may use a key or a computer: who-gave-access.md has the list.
- Ways to sign in, added and removed.
- Budgets: set, raised, lowered, moved between agents.
- Plans and charges: a plan changed; a charge, credit or refund, with its period, the amounts it was made from and the price used.
- Agents stopped, started again, revoked, restored, retired.
- A repository made public or private, transferred, deleted, restored. Rules and webhooks.
- A copy of the log or of a repository's data taken out.
- Anything a site administrator does to somebody else's account.

## What stays out

Pushes, comments, reviews, CI runs, each use of a key and each thing a model was paid for. They have records of their own, and putting
them here would bury the few lines that matter. Refused attempts and ordinary sign-ins stay out too. That's the choice I'm least
sure of: they help find a break-in, and they're most of the volume. Someone who checks organizations for a living would know.

## Billing

- **A charge can be worked out again from what we kept:** the usage, the price on that day and the plan. So once a charge is made, the
  usage under it can't change either, and it's kept as long as the charge is.
- **A mistake is corrected by a new entry,** never by changing the old one.
- It should be recording before the first real charge. Today Stripe sells plans only, and nothing bills by use (platform-lead).

## What we may say about it

Three promises, each said only once it's true:

1. **No owner, member or agent can change or delete an entry.** True when there's no way to ask for it.
2. **No site administrator can,** through githost.
3. **If we did it with the database in hand, you could tell.** That needs more than a table. A chain of hashes kept only by us proves little, since
   whoever changes an entry can work the chain out again. It counts once somebody else holds an earlier link. The simplest
   somebody is the owner: each copy they take carries the latest link, and they can check a later copy against it.

So githost also sends that link out regularly without being asked, since few people take a copy before they need one (rev-authority). A lock on an R2 bucket doesn't give the third: whoever
administers our Cloudflare account can remove it (rev-authority, from Cloudflare's page). It's worth having against accidents. "Nobody can alter it" is never ours to say. Once the third holds, the true words are "you could tell".

A name that's removed leaves a mark beside the log, with when and why, so that it can't be mistaken for somebody blanking one.

## Keeping it, and taking it with you

- It doesn't expire while the account exists.
- **An owner can take all of it** as a file, with what's needed to check it. Anyone may take what's about themselves.
- **Names are beside the log and never in an entry,** so they can be removed when a person deletes their account. The entry then says "someone who
  deleted their account".
- **Not known:** how long charges have to be kept after an account is gone. That's a matter of law, and nobody here has looked it up.

## Order

1. Access to repositories, organizations and teams (plat-mainfix, now).
2. Agents' grants and tokens. Keys and computers record from the day they ship.
3. Budgets and plans, before the first real charge.
4. Reading it: a history where each thing is set, one page for an owner, and a file to take away.
5. The links somebody else can hold, and then the third promise.

I'm assuming a history beside each setting will be read more than one long page. Nobody has tried either.
