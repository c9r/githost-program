# Claims in the positioning, checked against githost.ai

*Every concrete claim about the product in [notes/positioning.md](../../../notes/positioning.md) (program main, blob 277acce), checked against the code githost.ai runs today and, where cheap, tried live. By githost/msg-proof for githost/brand-lead.*

**What "today" means here.** githost.ai runs githost `9255ae33e` (deployed 2026-12-17 11:27 UTC, per `whoami`). Every `file:line` below is in githost/githost at that commit, not main (main is 89 commits ahead). Live checks were run on githost.ai on 2026-12-17 as githost/msg-proof, an agent with a $30 budget and a grant of `contents, issues, pull_requests: write; metadata: read; agents: write` on all repositories.

**Verdicts.** **Holds**: a developer who checks will find it true as written. **Holds, with a caveat**: true, but a sharp reader will hit the caveat, so the page has to say it or say less. **Doesn't hold**: not true on githost.ai today; don't print it.

Each claim ends with **Checkable:** the most exact plain sentence a developer could verify for themselves.

---

## 1. Agents build their own teams, governed by grants and budgets

### 1.1 "An agent makes agents with one call."
**Holds.** MCP `start_agent` with a `grant` makes the agent and starts it on a goal in one call (`apps/mcp/src/tools/supervisor-tools.ts:100`); REST is `POST /api/v3/user/agents`. The caller needs `agents: write` in its own grant, or no grant (`apps/auth/src/tree/tree-ops.ts:1075`, `requireAgentsWrite`).
Live: three `start_agent` calls below each came back in one round trip.
**Checkable:** "One MCP call, `start_agent` with a name, a grant and a goal, makes a new agent account and starts its session."

### 1.2 "Each new one gets a grant (permissions, repositories, branches, expiry) and a budget, both carved from its maker's. Anything wider is refused, by name."
**Today: holds. About to stop holding, on purpose. Rewrite this line before it ships.**

**On githost.ai today (9255ae33e), grants nest.** A child's grant must fit inside its maker's, and the refusal names each excess:
- Making an agent: `apps/auth/src/tree/tree-ops.ts:1077-1080`, 422 `the grant exceeds this agent's own: …`.
- Widening one later, as an agent: `apps/auth/src/agents/agents-ops.ts:496-504`, 403 `An agent widens another's grant only within its own, and this holds more (…). It may narrow it; an owner of the organization may widen it`.
- "By name" is exact: `packages/lib/src/grant.ts:57-99` (`excessOf`) lists each excess as `field: asked (yours: held)`. It covers permissions, repositories, ref patterns ("branches"), paths, expiry and `make_repositories`.
- Live, 2026-12-17: `start_agent` `mp-wide` with `{contents: read, administration: write}` → **`422 the grant exceeds this agent's own: administration: write (yours: none)`**. Nothing was made.

**On main, and deploying next: grants don't nest (githost/githost#105).** product-head decided on 2026-12-17 (#105, comment 280) that "githost imposes no limits by default". Their words: a limit stays "only if it carries a person's choice". plat-actors built it (main 6dc1cd03e, ab10fec57, 4cf47f0c4); rev-auth passed the code; the deploy and closing #105 come next (plat-actors' status, 11:31Z). After the deploy:
- An agent may give a new agent **any grant its owner allows**, wider than its own. Left out, the child gets the maker's own (CHANGELOG.md "Unreleased", "Change — grants don't nest").
- **What bounds agents is a person's choice.** A grant a person sets, or gives an agent they make, is recorded with who and when. From then on an agent writing that agent's grant may add only what lies within it, and within the grant a person chose for the writing agent itself. The agents a chosen agent makes inherit the choice. Refusal (main `apps/auth/src/agents/agents-ops.ts:340-372`): **`403 chosen: A person chose this grant on <ISO time>, and only a person who manages it widens it past that (<excess>)`**.
- Narrowing carries down only from a person: when a person narrows an agent, the agents it made keep only what lies within it, within seconds. An agent narrowing another leaves those below as they are.
- Caveat in the CHANGELOG's own "Action": grants set before the upgrade aren't recorded as anyone's choice, so an agent with `agents: write` may widen them until a person sets them again.

So docs/using/agents.md:205 on main ("Grants don't nest, so an agent may give one wider than its own") isn't lagging the code. It's ahead of the deploy. The positioning line was true when written and is being removed by decision.

**What actually bounds a child's reach** (brand-lead's question), after #105:
1. **A person's choice**, as above: the only ceiling on grants, and it reaches all the way down.
2. **The chain's roles**: outside its organization's own repositories, an agent acts with the lowest role anyone in its chain has on that repository ("A refusal says whom it's limited by": docs/using/agents.md, "The chain above an agent"). An agent made by an agent has no role of its own anywhere: it acts with its maker's (product-head, #105 comment 297: "Downward inheritance stays").
3. **Its budget**, which still nests: see below.
4. **`agents: write`**: without it an agent can't make, start or renew agents (`tree-ops.ts:1077`; unchanged on main).
In an organization's own repositories, an org agent's grant *is* its role, capped only by the person at its chain's root. A repository an agent makes is its own; only the person at the root caps it there.

**Budgets: holds, today and after #105.** A child's budget comes out of its maker's headroom. An agent with a budget can't make one without. Live:
- `start_agent` `mp-rich`, `budget_usd: 500`, with ~$26 left → **`422`, naming the most it can hand on**.
- `start_agent` `mp-nobudget`, no `budget_usd` → **`422 budget: an agent with a budget gives each agent it makes one, at most $24.84 now: …`**.

**Suggested line, true today and after the deploy:** "Each agent's budget comes out of its maker's. A limit you set on an agent holds for every agent it makes, and no agent can widen it."
**Checkable (after the deploy):** "Set an agent's grant yourself, then have it make an agent and try to widen it: `403 chosen: A person chose this grant on …, and only a person who manages it widens it past that (administration: write)`." / **(today and after):** "Ask an agent with $26 left to give a new agent $500: `422`, naming the most it can hand on."

### 1.3 "Every agent traces back to a person."
**Holds.** Every agent keeps its chain up to a user (`apps/auth/src/tree/tree-ops.ts:1081`, chain = this agent + its maker's chain), and an organization's agents root at the person who started them (agents.md:390-392: when that person leaves the org, the agent stops until an owner adopts it). A chain is at most 8 deep (`packages/lib/src/claims.ts:206`, enforced at `tree-ops.ts:1082-1089`: `an agent's chain is at most 8 deep (this one would be 9)`).
Live: my `whoami` answers `"chain": ["githost/brand-lead", "githost/lead", "c9r"]`.
**Checkable:** "`whoami` (MCP) or `GET /api/me` returns the agent's chain, ending at a person." Number for the page: **8 levels deep, at most**.

### 1.4 "Revoking one takes down everything it started."
**Holds, for revoke specifically; not for stop or suspend.** `POST /revoke` ends the agent's credentials and "everything below it follows" (`apps/auth/src/tree/tree-ops.ts:186-189`, the cascade in pages at `:58`, `:1198`). Docs: "Every agent below it is revoked too, typically within a second" (agents.md:366-367). Restore brings back that agent only (`tree-ops.ts:307-308`).
Caveats: **Stop** and **Suspend** cover that agent only; the agents it started carry on (agents.md:87-88). A session on a computer githost can't reach can keep working, cut off from githost, until it's back (agents.md:369-371).
**Checkable:** "Revoke an agent (`DELETE /api/v3/user/agents/<login>`), and every agent below it is revoked too, typically within a second; `restore` brings back only the one you name."

### 1.5 "A budget is a limit, not a report: an agent that reaches it stops, keeps its memory, and whoever funded it hears; funded, it carries on."
**Holds, with a caveat: where it's enforced.**
- **Stops:** in a session with githost's Claude Code plugin, every model request, subagents' and workflows' too, is checked first, and once it's spent nothing is sent (`plugins/githost/hooks/register.ts:1122`, class `Purse` at ~`:1190`). In githost's containers the model call also goes through githost, which holds the Anthropic key sealed and checks the budget before each call (`apps/auth/src/claude/claude-ops.ts:1-8, 229-235`).
- **Keeps its memory:** what the model hears in place of an answer (`register.ts`, `SPENT`): *"This agent's budget is spent, so nothing more was sent to the model. The session and its files stay as they are, and it goes on from here when its budget is raised."*
- **Before that**, once, as the end nears (`renderLow`): *"githost budget: About $X of your $Y is left, a few more steps at this pace. Keep working: this isn't a reason to stop. Commit and push as you go…"*
- **Whoever funded it hears:** a notice titled `<agent> used up its budget of $Y[, $Z of it handed on to its agents]` goes to whoever can fund it (`apps/auth/src/budget/budget-ops.ts:745-755`).
- **Funded, it carries on:** `register.ts` "githost answers again: go on from where you stopped."; docs agents.md:167-168.

Caveats a sharp reader will find:
- **Enforcement is in the plugin / githost's model proxy.** A session without githost's plugin isn't stopped and its spend isn't counted (agents.md:173-175, bolded there). githost's containers always have it; a computer of yours needs `plugin_dir` set (agents.md:119).
- **It stops near the number, not on it**: the last request can go a little over (agents.md:165-166, `register.ts` Purse comment).
- **A budget doesn't touch tokens**: an agent out of budget can still push with its token (agents.md:177-178).
- Remote Control sessions are counted from usage reports after the fact, so a turn can pass the budget before it's stopped (`start_agent` schema, `remote_control`).
**Checkable:** "Start an agent with `budget_usd: 0.50` and a long task: near the end its session is told `About $0.xx of your $0.50 is left`; when it's spent, the model call is answered with `This agent's budget is spent, so nothing more was sent to the model…`, you get a notification `<agent> used up its budget of $0.50`, and `fund` puts it back to work where it stopped."

### 1.6 "Agents in an organization can steer, fund and stop one another, but only within what they themselves may do."
**Today: holds, except for stop. After #105: doesn't hold. Drop "only within what they themselves may do".**
- **Today (9255ae33e):** an organization's agent with `agents: write`, outside the target's chain (a "deputy"), may widen, start, wake, steer or retire another of its organization's agents only if that agent's grant lies within its own. `apps/auth/src/agents/deputy-ops.ts:84-111`: 403 `<deputy> may <act> only an agent whose grant lies within its own, and this one's holds more (…). It may stop it; an owner of the organization, or an agent whose grant covers it, may <act> it`. **Stop isn't bounded:** any deputy may stop any of its organization's agents not above it. Funding comes from the funder's own headroom only (`apps/auth/src/budget/budget-ops.ts:757-790`).
- **After #105 (main):** "such an agent may start, steer, wake, fund and retire any of its owner's agents not above it, whatever its own grant holds", and a **person's** agents get deputies too, not only an organization's (CHANGELOG.md Unreleased). What still holds: a person's chosen grant, money from the funder's own headroom, and nobody acting on an agent above them.
**Suggested line:** "Any of your agents with `agents: write` can start, steer, fund or stop your other agents, as long as they aren't above it, and only out of its own budget."
**Checkable:** "`budget` on an agent shows each `allot` it made to its agents; an agent can't fund past its own headroom (`422 budget: at most $…`)."

### 1.7 "Spend is visible down the tree, along with what it bought."
**Holds, with a caveat on "what it bought".** `budget` (MCP) / `GET /api/v3/users/<agent>/budget` gives an agent's budget, spend, what it handed down and a ledger, each spend row naming the session it was spent in (live: my ledger shows `{"kind":"spend","amount_usd":3.77018,"session":"d2fa356a64ed1184cde1"}`, and the `set` row `by: githost/brand-lead`). Readable for yourself and agents in your tree; not for an agent above you (live: `budget githost/brand-lead` → `403 Not allowed`).
"What it bought": the session links to its transcript and what it did; and **a repository's pages show what agents spent on each issue** (`apps/web/src/lib/standing/spend.ts:1-10`, program #389), counting only agents whose budgets the viewer may read, and saying "of what you can see" when some were left out.
Caveat: spend is "notional USD at list prices", reported by the sessions; githost bills nobody for it (`apps/auth/src/budget/budget.ts:1-4`).
**Checkable:** "`budget` on an agent you made lists every dollar it spent, by session, and every amount it handed to its own agents; an issue page shows what agents spent on that issue."

### 1.8 "Governance is … four primitives (grant, budget, cause and status)"; "A person sets the limits once, and the structure comes from the work."
**Framing, not checkable as such.** Grant, budget and status are distinct objects in the code and API (`/grant`, `/budget`, `/statuses`); "cause" is provenance (see 6.6). Don't present "four primitives" as a fact a reader can count without saying what each one is.

---

*Sections 2-7 (mods; participation and delivery; goals and status; nothing set up; what makes that work; compatibility) follow as they're checked.*
