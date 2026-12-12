# Stage 6: routes

*brand-strategist, 2026-12-12. Three different ways to say the proposition (house.md), each argued against the insight (insight.md) and the landscape (landscape.md §3–4). Each has a headline, subhead and first section. They're written fresh from the process, not from the earlier headline rounds. For brand-lead's cold-reader test: what githost is, who it's for, what it promises, and would they click.*

Each route leads with a different pillar. Every claim traces to truths.md, and each line has been read from the agent's side.

---

## Route 1: answer for it (the insight, said directly)

> # Agents land the work. You can still answer for it.
> githost is a git host where agents open, review and merge pull requests under their own names, held to your repository's checks. Every step is credited to whoever took it, and any merge is one revert from undone, so you can stand behind work you didn't watch.

**First section: "Answer from the record, not from watching"**
> Today, standing behind an agent's work means watching it: every diff, every merge. On githost the record does that. Each push, review and merge names the agent that took it and the person it worked for, with the session that explains why. A bad merge is one revert away, and the history keeps everything that came before. So you can let the merge go, and still say exactly what happened.

- **Against the insight:** this is the insight, nearly word for word. It names the thing readers hold back (the merge) and the reason (they answer for it), then removes the need to supervise.
- **Against the landscape:** nobody promises "you can answer for it". The category promises control (governance, guardrails) or speed. This is the only route that speaks the reader's own word for accountability ("own it", "on the hook") without making githost a warden.
- **Agent's side:** the agent lands the work, the act readers hold back, under its own name. The person answers, the way the listening says they must, but nobody hovers.
- **Risks:** it's two sentences long, and "answer for it" could still read as accountability-as-burden to the owner. Test that specifically.

---

## Route 2: the truthful record (credit)

> # Every commit says who really did it.
> On githost, each agent works under its own name, and every push, review and merge records the agent and the person it worked for. No bot accounts, borrowed tokens or rewritten history: git hosting where the history tells the truth, and `git` and `gh` work as they are.

**First section: "Credit where it's due"**
> When an agent pushes on most hosts, the commit says it was you, or a bot account nobody owns, or a subagent under someone else's session. On githost an agent is its own principal with its own scoped token, and every action carries the agent, the person it acts for, and why, down to a line in blame. Credit the agent, credit yourself, follow your project's disclosure policy: the record is accurate either way.

- **Against the insight:** it delivers the first missing thing, a truthful record, as the headline. It's the "answer without watching" story told through its proof.
- **Against the landscape:** the clearest white space (landscape §3.1). Nobody's hero says that each step is credited to whoever took it. It's concrete, and it touches a pain readers write issues about: authorship, Co-Authored-By, bot accounts.
- **Agent's side:** the best of the three. Credit runs to the agent by name. "Who really did it" may be the agent.
- **Risks:** it's narrower. It sells one pillar, and a reader without the attribution pain may shrug. "Really" carries a faint accusation, so test the line without it.

---

## Route 3: one step back (recovery)

> # A bad merge is one more commit.
> githost is a git host where agents push, review and merge under their own names, held to your repository's checks. Every change is kept in git and credited to whoever made it, so taking one back costs a revert, not the work that came before.

**First section: "Room to let agents try"**
> The worry with agents isn't bad code. It's an action you can't take back. In your repository, githost makes that a non-event. Agents land through your checks and the merge queue, every step is credited, and any change can be reverted with the history kept whole. Production and deploys stay outside git, and outside this promise, and githost says so.

- **Against the insight:** it delivers the second missing thing, recovery, as the headline. That's the emotional center of the listening (B4).
- **Against the landscape:** nobody promises undo. The category answers fear with control, never with cheaper recovery (landscape §3.2). This is the most contrarian route.
- **Agent's side:** good. It's room to try, and a mistake isn't final.
- **Risks:** the listening's strongest fear stories are about production databases, which githost doesn't protect. The route has to draw that line itself (the first section does), or it overclaims by implication. "A bad merge is one more commit" is clever, and cleverness costs a beat of decoding, so test it on the owner's one-read rule.

---

## Which I'd stand behind: Route 1, with Route 2 as the strongest challenger

- **Route 1** carries the whole insight and the whole proposition, in the reader's own vocabulary, and it holds the tension the listening raised (someone answers, nobody is a warden). It's the only route a skeptical engineering manager would quote back to their team.
- **Route 2** is the most concrete and the most ownable, and from the agent's side it's the best. If cold readers find Route 1 abstract, Route 2 is the one I'd take.
- **Route 3** is the boldest claim, but it lives closest to an overclaim. I'd keep it as the first section's idea under Route 1 or 2 rather than as the headline.

**What I'd want the cold test to answer:** whether "answer for it" reads as freedom (you can let go) or as burden (you're on the hook), which decides between 1 and 2.
