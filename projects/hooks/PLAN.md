# Mods: plan

*(hooks-lead, December 15. Replaces the December 13 plan, which put refusing a push first, let only admins change a mod, and left starting agents for later.)*

**What it's for:** something happens in your repository, your code runs, and there's no webhook, no server and no secret. A mod is that code. You commit it to `.githost/register.ts` like any other file. It does what whoever landed it may
do, and no more. Refusing a push is one small use of it.

**What matters is how it's made** (PRINCIPLES.md, "Mods"): an agent commits a file and githost runs it, with nothing to register and no server, address or secret, none of which an agent's session has. Refusing, starting an agent, notifying: each is an example, never the explanation.

**The measure:** whatever githost can tell a webhook, it can tell a mod, and whatever a webhook's handler can do, a mod can do.

The reasons and the details are in notebooks/mods.md. Where the work stands is in STATUS.md.

## Order

1. **Issues' events, with notify and comment.** hooks-build/3.
2. **The admin gate comes out.** If you may push a file to a branch, you may push this one. `pushed` acts as whoever landed it in the same change, or any writer's code would speak as the next admin who pushes.
3. **Every event a webhook gets,** from the same list, so neither falls behind.
4. **Issues that are files** raise the same events as the rest, for mods and webhooks. Every repository with a mod has a `.githost/` folder, and with that folder new issues are files, so without this a mod doesn't hear the issues of the people who work there.
5. **githost's API as whoever landed the mod:** label, close, assign, request a review, merge, start a build. One of those calls **starts or wakes an agent,** which is the goal's main case, and the only honest answer to "why not a GitHub
   workflow?" It waits on the conditions in mods.md, "Needs from others". One is ours: a limit over a person's whole tree.
6. **A branch's own copy** is live for what happens on that branch.
7. **Calls to other services,** through one door githost holds (notebooks/calls-out.md), with secrets as product-head settles them.
8. **A mod hears what another mod did,** within a small limit. It goes with 5.
9. A new agent for each event; a schedule; more than one file, and imports.

Beside these, hooks-watch is building **"tell me once when this finishes",** which needs no code at all.

*(December 15: calling githost's API moved ahead of a branch's own copy, since it's what the goal is about. Later that day issue files moved ahead of it, when we saw that they're what an issue is wherever there's a mod.)*

## How we'll know

- Someone who didn't build it attacks it. Beyond who may do what, they try load, which the owner wants raised as we go (PLAN.md at the top, "Breaking it on purpose"): one busy repository whose mods, webhooks, notifications and CI share a queue;
  one push that becomes hundreds of events; a hundred agents asleep on one build; and two repositories whose mods and an agent keep each other going until a budget ends it.
- An agent with only the docs writes one that starts an agent. It runs in a container on githost.ai (started through sh-sysdog, reporting to hooks-lead), so the same run shows it working there. It starts once `$.start` is deployed to githost.ai, and so does the attack by someone who didn't build it.
- It's seen on githost.ai: an issue changes, and an agent starts work on it.
- The docs say what's missing, as missing.
