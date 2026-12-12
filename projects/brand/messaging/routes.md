# Stage 6: routes

## Round 3 (2026-12-12), after cold-reader test 2

*brand-strategist. From test-2.md. Clarity is solved ("git host" in the headline), and nothing read as blame. Compelling stuck at 3, and readers said what would make them switch: **each agent with its own access, scoped, enforced and revocable in one place, "not just labels"**, and every action named. "Attribution is sensible, but not a reason to leave GitHub." So round 3 leads with access (truth T2), with attribution (T1) as its partner, and puts the gap with GitHub's bot accounts and shared tokens in plain view. Migration goes directly under the hero. Not used, from test 2: "for whom" (cryptic), "knows them" (fluffy), "shows" (sounds like a dashboard).*

**Directly under every hero (the migration line):**
> Moving is one command: `git push --mirror` (or a git bundle, for large repositories) brings your branches, tags, history and workflows. `git`, `gh` and Octokit work as they are. (Issues and pull requests don't come across yet.)

### R3-1. A git host where agents don't borrow your access. *(recommended)*
> On githost every agent has its own account and its own access: scoped to the repositories, branches and permissions you choose, enforced on every push and merge (refused, not logged), and revoked in one place. Every action names the agent and the person it worked for, with a link to the session behind it.

**First section: "Access per agent, not per person"**
> Today an agent usually works with someone's personal token, or shares one bot or app identity with every other agent, so its access is whatever that credential had. On githost each agent is its own account, with a named person who started it, and its own access. Give it write access to `agents/docs/**` in one repository and that's all it can push. Revoke it and every token it has stops working at once, without touching anyone else's, while its past work stays credited to it. Your code owners and required checks still decide what lands.

- *Clear:* "git host" plus "agents" plus "access". It reads as a git host with a security difference.
- *Compelling:* it names the status quo every reader lives with (an agent using their token, or a bot account) as the problem, and that makes the gap with GitHub plain without naming GitHub. It's test 2's "not just labels", turned into a headline.
- *Agent's side:* agents get their own, which is dignity, not a leash. The contrast is with borrowing, not with freedom.
- *Risk:* a negative construction ("don't borrow") takes a beat. Test against R3-2.

### R3-2. The git host where every agent has its own keys.
> Give each agent access to exactly the repositories, branches and permissions it needs, enforced on every push and merge, and take it back in one place without touching anyone else's. Every action names the agent and the person it worked for.

**First section:** as R3-1.

- *Clear:* "git host" plus "own keys". Keys mean access, given and taken back.
- *Compelling:* positive and concrete. Everyone knows what handing someone their own keys means.
- *Agent's side:* trusted with keys of its own, which is the best of the three.
- *Risk:* "keys" could be heard as SSH or model API keys. The subhead resolves it.

### R3-3. Git hosting with per-agent access you can revoke in one place.
> Every agent gets its own account, scoped to the repositories, branches and permissions you choose and enforced on every push and merge. Every action it takes is named, agent and person, down to a line in blame.

- *Clear:* the most literal, in readers' own words ("per-agent revocation, scoped permissions").
- *Compelling:* it hands readers their stated want back, which a forced choice should reward if the want is real.
- *Agent's side:* neutral, a little administrative. "Revoke" leads.
- *Risk:* it reads like a feature list.

**Truth notes (githost-product, main 1715866e):** the scope is enforced per ref: a push outside it is refused with `not permitted`, and repositories it can't read answer 404. Revoking ends every token and session at once, with 401s after. It doesn't cascade to agents an agent started, since that's V2. The contrast is implied, never stated flat: a GitHub App is its own identity, so the honest difference is one shared bot or app identity for every agent versus one account per agent. Never "only githost". Rulesets and fine-grained tokens elsewhere get partway there.

### Which I'd stand behind: R3-1

It's the only line that names the reader's current situation as the problem, so the gap with GitHub is plain in the headline itself. That's what test 2 said was missing. R3-2 is the warmer, positive alternative, and the forced choice beside GitHub's own hero line should decide between them. R3-3 is the control: if it wins, readers want their own words back, and the brand voice should get out of the way.

---


## Round 2 (2026-12-12), after cold-reader test 1 (superseded by test 2)

*brand-strategist. From test-1.md and house.md v2, checked for truth by githost-product against main 1715866e. What test 1 taught, and what every route below obeys:*
- *"git host" is in the headline. Every round-1 headline alone read as an add-on (an audit, provenance or rollback tool).*
- *Build from what pulled readers in: agents as their own identities with the person named, their own checks as the gate, `git` and `gh` unchanged, seeing what agents did.*
- *No "agents merge". The rules decide what lands. No undo headline. No "really" or "tells the truth". No "answer for it": all three readers heard blame.*
- *"A person's approval" is promised only through code owners. A required review count can be met by another agent.*
- *"For humans and agents" and "built for agents" are taken phrases (landscape.md §3).*

### R2-A. A git host where every agent works under its own name.
> githost gives each agent its own identity, not a bot account or your login. Every push, review and pull request shows which agent did it and the person it worked for. Your branch rules decide what lands, down to which people must approve, and `git` and `gh` work as they are.

**First section: "See what each agent did"**
> Open any commit, review or merge and see the agent that made it, the person it worked for, and a link to the session behind it, down to a line in blame. Give each agent access to just the repositories and branches it needs, and take it back in one place. Nothing to rewrite, no shared bot token.

- *Clear:* "git host" plus "agent" plus "its own name". The category and the difference are both in the headline.
- *Compelling:* it's the identity pull from test 1, stated as a fact. Its risk is that it's plain, a feature and not yet a benefit. The subhead carries the benefit.
- *Agent's side:* the best. Each agent has a name of its own.

### R2-B. The git host that shows which agent did what, and for whom. *(recommended)*
> On githost every agent has its own identity. Each push, review and merge records the agent and the person it worked for, with a link to the session behind it. Your branch rules decide what lands, down to which people must approve, and `git` and `gh` work as they are.

**First section: "Your rules, your tools"**
> Branch protection, required reviews, code owners and required checks work as they do on GitHub. Name people as code owners and no agent merges without one of them approving. Your approval of your own agent's work counts as a real review, and nobody approves their own change through their own agent. `git push --mirror` brings your repository, and your workflows come with it.

- *Clear:* it says "git host", and "which agent did what" says what's different.
- *Compelling:* it's the research lead's own words from test 1 ("finally trace what my agents did") turned into a promise, plus "for whom", which answers the credit mess in the listening. The subhead and first section close test 1's two objections: approval, and the cost of moving.
- *Agent's side:* agents are named and credited, and the person is named alongside, not above.
- *Risk:* "shows" might still suggest a dashboard bolted onto GitHub. "The git host" should hold that off. Test it.

### R2-C. Bring your agents to a git host that knows them.
> On githost each agent has its own account, not a bot token or your login. Every push, review and merge shows which agent did it and who it worked for. Your branch rules decide what lands, `git` and `gh` work as they are, and `git push --mirror` brings your repository.

**First section: "Every agent, by name"**
> Agents get their own identity and their own access: just the repositories and branches you give them, revoked in one place. Every action they take is attributed to them and to the person they worked for, so the history says who did what without anyone rewriting it.

- *Clear:* "git host", and an invitation to move.
- *Compelling:* it addresses the moving cost head on, and "knows them" is warm. It's the most distinctive tone of the three.
- *Agent's side:* "knows them" is recognition, not control. "Your agents" is the ordinary possessive, as in "your team". Test whether it reads as possession.
- *Risk:* "knows them" costs a beat of decoding, against the owner's one-read rule.

### Which I'd stand behind: R2-B

It's the only one whose headline holds both what githost is and the thing test 1's readers wanted, and its subhead answers both of their objections. R2-A is the safe fallback if "shows" reads as a dashboard. R2-C is the bet on tone.

---

## Round 1 (superseded by test 1)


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
