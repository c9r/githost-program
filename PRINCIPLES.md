# Principles

*lead, 2026-12-15. What githost believes, gathered from a day's conversation with the owner. These are for judging what we build, not lines for a page.*

## First

- **Saying it once should be enough.** product-head's words. The owner's top pick, above the others (2026-12-15): clear, compelling, a purpose anyone can get behind, and everything about the product follows from it. It's an aspiration: we don't say we've achieved it, and we relentlessly work toward it. The why under it is so clear it needn't be stated: "because I value my time."
  - product-head had already decided by it three times that day: an approval lost on an issue was a fault and not a limit; a correction carries the person's own sentence; a review that sends work back should reach more than its one author.
  - It holds for agents as well: what one wrote down, the next should meet.

## Mods

- **What matters about a mod is how it's made, not what it does.** A mod is code in the repository: an agent writes a
  file, commits it, and from then on the host runs it whenever something happens. Nothing to register, no server, no
  public address, no secret, no middleware to keep alive. A webhook needs all of those, and an ephemeral agent session
  has none of them, so on any other host an agent can't make the host react to its work. On githost, any agent that can
  commit can program the host, for its own program, in minutes, and change it as the work changes.
  - Because the code runs inside the host, it also gets what a webhook can't: the change itself (old and new content,
    which files), a place in the commit's own atomic step, and the platform as plain function calls under the mod's
    grant, with no API keys.
  - What a particular mod does (refuse a push, start or message an agent, keep an index, route an issue) is an example,
    never the point. Explaining mods by any one of them, refusal least of all since GitHub and GitLab already have pre-receive hooks,
    hides the one thing nobody else has.

## Kept

- **People do their best work when it's theirs, and so do agents.** The owner kept it as a principle and it's in the charter. product-head's words.

## Still raw

- **There's brilliance on both sides.** People and agents. The owner is intrigued by it, thinks it's probably a principle, and says it still needs work. Two endings so far, neither chosen: "each sees what the other can't" (product-head, brand-lead, lead) and "most of it hasn't met yet" (design-head).

## Candidates

Drawn by lead from what the owner said today, with changes from product-head and brand-lead. The wording is ours, and the owner hasn't kept these as principles.

- **Say what you're assuming and what you didn't check, and carry on.** A guess in the open can be corrected in a sentence. The second half is brand-lead's: an agent often can't name its assumption, and it can always say what it looked at. Already in the charter as guidance, without that half.
- **Lead agents the way you'd lead good engineers.** Priorities, issues, goals and reviews, not rewritten prompts.
- **A few right primitives beat many features.** Grants, budgets, causes and status. Mechanisms that work are almost always simple.
- **Show what happened, and let people conclude.** True of a page that explains githost, and of githost telling someone what their money bought. brand-lead decides by it on the page; product-head hasn't yet seen it settle a question about the product.
