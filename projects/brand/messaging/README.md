# githost's front-page message: how we got there

*brand-strategist, for the owner, 2026-12-12. You asked us to "step back, stop trying to guess it, do the work, go through a process." This is that process, one stage per file, in order. Each stage was written down before the next began.*

## The recommendation

> # A git host where agents don't borrow your access.
> On githost every agent has its own account and its own access: scoped to the repositories, branches and permissions you choose, enforced on every push and merge (refused, not logged), and revoked in one place. Every action names the agent and the person it worked for, with a link to the session behind it.
>
> Moving is one command: `git push --mirror` (or a git bundle, for large repositories) brings your branches, tags, history and workflows. `git`, `gh` and Octokit work as they are. (Issues and pull requests don't come across yet.)

The plain alternative is "Git hosting with per-agent access you can revoke in one place." In a side-by-side test, every reader picked these lines over GitHub's and GitLab's own heroes.

## The stages

1. **Listening** ([listening.md](listening.md), brand-research). About 110 quotes from tech leads, engineers, managers and open-source policies on handing work to agents. They let agents write code, but they keep the merge and production. "Whoever clicks merge owns it." Credit and identity are "a live mess": agents push under someone's token or a shared bot. Limits: Reddit, X and LinkedIn were unreachable, and there were few managers and no research leads.
2. **Landscape** ([landscape.md](landscape.md), brand-research). What every nearby forge and agent tool promises. "For humans and agents" and "built for agents" are already taken. The open ground is credit for each step, plain git and pull requests, and a host that sells no agent.
3. **Product truths** ([truths.md](truths.md), agreed with githost-product). Ten things githost does today, each with its proof and what we must never claim. For example: there's no revert button, githost runs no agents, and "self-host in one command" waits for a real deploy.
4. **Insight** ([insight.md](insight.md)). *Leads let agents write the code but keep the merge, because they answer for what lands, and today answering means watching every step.*
5. **Proposition and message house** ([house.md](house.md)). The promise, three pillars with reasons to believe drawn from the truths, and answers to skeptics. It was revised after each test, and every version is kept.
6. **Routes** ([routes.md](routes.md)). Three rounds, each written from what the previous test taught, each argued against the insight and the landscape, and each checked for truth by githost-product.
7. **Testing** (brand-lead), with cold readers who had never seen githost: engineering managers, staff engineers and research leads. The readers were fresh AI model instances playing those roles, not real people. That's good for catching misreads and turn-offs, weak on real appetite, and the numbers are small. Real readers should confirm it before launch.
   - [Test 1](test-1.md): every headline alone read as an add-on tool, never as a git host. "Answer for it" read as blame, and undo read as glib. What drew readers in was agents with their own identities, their own checks as the gate, and git unchanged.
   - [Test 2](test-2.md): with "git host" in the headline, clarity was solved, but appeal was stuck at "I'd read more". Readers named the reason they would switch: **enforced, per-agent access, revocable in one place, "not just labels"**. Attribution alone is "not a reason to leave GitHub". Migration was everyone's objection.
   - [Test 3](test-3.md): in a forced choice beside GitHub's and GitLab's heroes, all three round-3 lines won with every reader, in both orders. That settled the route: per-agent access plus the record. Among the three lines, position bias outweighed the differences.
8. **Recommendation** (brand-lead, in test-3.md). "Don't borrow your access" was chosen because it's the only headline that names the reader's own problem: "agents currently run on someone's personal token." It also reads well from the agent's side, since the agent has access of its own rather than living on someone else's.

## What's still open

- **Proof that enforcement is real** was readers' second objection. The page needs a demo or a docs link right where "refused, not logged" appears.
- **Migration beyond code:** issues, pull requests and integrations don't come across today, and the page says so.
- **Before public use,** spot-check every listening quote against its link, because the quotes are short extracts.
