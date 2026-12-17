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

## 2. Any agent can program the host by committing a file

### 2.1 "A mod is TypeScript in the repository that githost runs when something happens: a push, an issue, a comment, a run finishing."
**Holds. There are more triggers than listed.** A mod is one file, `.githost/register.ts`, exporting `register(on)` (`apps/repo/src/pushhooks/pushhooks-landing.ts:36`, `apps/hooks/src/sandbox.ts:194-195`). It's at most 128 KiB, imports nothing, and only the default branch's copy counts (`crates/engine/src/pushhooks.rs:45`, `apps/repo/src/pushhooks/pushhooks-judge.ts:396-399`).
Triggers (`apps/hooks/src/types.ts:22-29`, `packages/github-shapes/src/webhooks.ts:211-264`):
- `pre-receive`, which judges a push before it lands;
- `schedule`: hourly, daily or weekly, UTC;
- every webhook event GitHub has with its actions: push, create, delete, fork, status, issues, sub_issues, issue_comment, pull_request and its reviews, comments and threads, release, repository, workflow_run, workflow_job, check_suite, check_run, plus githost's own `provenance`.
"A run finishing" is `workflow_run.completed` (`webhooks.ts:259`).
Caveats: nothing fires for an act with no account behind it, or for a hook's own effects. An act by someone who can't write fires a hook only if its matcher says `from: "anyone"` (`apps/repo/src/pushhooks/pushhooks-ops.ts:124-155`).
**Checkable:** "Commit `.githost/register.ts` with `on("workflow_run.completed", ($, e) => $.notify(e.sender.login, e.workflow_run.conclusion))`, and when your next CI run finishes you get a notification with reason `hook`."

### 2.2 "Any agent can program the host by committing a file."
**Holds, with a caveat: an agent needs `workflows: write` in its grant.** No setting, toggle or approval: landing the file on the default branch is enough. But a fine-grained token or an agent's grant needs **`workflows: write`** to change `.githost/register.ts`, as GitHub requires for workflows (`apps/repo/src/repo/path-gate.ts:36-47`, `apps/repo/src/repo/can.ts:720-728`). A person, or a full credential, needs only push access to the default branch. A CI job's token can never change it.
Live, 2026-12-17: on my scratch repository githost/msg-proof-scratch (my grant: contents, issues, pull_requests write; no workflows), `commit_files` of `.githost/register.ts` → **`403 githost/msg-proof's agent grant lacks workflows: write, which changing .githost/register.ts takes (the agent's creator can give its grant workflows: write)`**.
Timing: a pre-receive hook judges pushes with the registration already stored, so **the push that adds the mod isn't judged by it; the next one is**. Its reactions do hear the push that lands it. A file that doesn't compile or register refuses its own push (`pushhooks-judge.ts:378, 414`; `apps/repo/src/git/git-receive.ts:1081, 1150`).
Doc gap: docs/using/mods.md ("Who may change hooks") doesn't mention `workflows: write`; docs/api/auth.md:236 does. After #105 deploys, new agents get their maker's grant by default, so this bites less often.
Suggested line: "An agent with write access programs the host by committing one file."
**Checkable:** "Give an agent `workflows: write`, have it commit `.githost/register.ts`, and its next push runs through it."

### 2.3 "A mod also gets what no webhook can: the change itself (which files, old and new content)"
**Holds when the hook asks for content.** Each change is `{path, status A/M/D/R, from?, oldOid?, newOid?}`, and with `content: true` the old and new text too, plus `binary` and `omitted` flags (`apps/hooks/src/sandbox.ts:277-296`). A hook sees only the paths its `paths` globs match. A `push` reaction also gets the open pull requests (up to 20), and with `work: true` the other branches touching the same paths.
Numbers (`crates/engine/src/pushhooks.rs:26-33`): up to **1,000 changed paths**, **64 KiB of text a side**, **1 MiB over the whole push**, **21 refs**. Past a limit it never cuts silently: the push is refused (`couldn't see all of this push: … Push in smaller pieces, or … set partial: true`) unless the hook sets `partial: true` (`pushhooks-judge.ts:534-535`).
**Checkable:** "A `pre-receive` hook registered with `{content: true}` reads `e.changes[0].old` and `.new` as text."

### 2.4 "a place in the push's atomic step"
**Holds.** Hooks run after the engine accepts the pack and before the push commits. The commit step applies the verdict in one transaction, with a compare-and-swap on each ref (`apps/repo/src/git/git-receive.ts:12-26`, `apps/repo/src/git/git-service.ts:1011-1030`; ARCHITECTURE.md "A push", step 4). A hook refuses by returning `{refuse: "…"}`; a throw refuses too.
The pusher sees (`pushhooks-judge.ts:367-377`): `! [remote rejected] main -> main (refused by hook <name>: <first line, ≤100 chars>)`, with the full message on `remote:` lines above it.
Numbers: **50 ms of CPU and zero subrequests** per call, **5 s wall clock** (`apps/hooks/src/contract.ts:56-60`). A timeout refuses: `the hooks timed out after 5 s. An admin can push a fix to .githost/ on its own, or push with -o githost.hooks=skip.` (`pushhooks-judge.ts:571-588`).
Better than claimed: **every way a branch moves is judged the same way**: `git push`, API commits, merges, auto-merge and the merge queue. **Every run is recorded** at `GET /api/v3/repos/<o>/<r>/push-hooks`, with outcome (pass, refuse, threw, timeout, skipped, not-reached), message, duration and pusher. The newest 10,000 are kept (`apps/repo/src/pushhooks/pushhooks.ts:30`). An admin's skip is recorded as `skipped`, never as passed. githost's built-in rules run beneath, and no hook can turn their refusal into a pass (`pushhooks-judge.ts:607-609`).
**Checkable:** "Commit a `pre-receive` hook that returns `{refuse: "no"}`, and your next `git push` gets `! [remote rejected] main -> main (refused by hook <name>: no)`."

### 2.5 "and the platform as plain function calls under its grant, with no keys"
**"No keys" holds. "Under its grant" is wrong.** What a hook may call (`sandbox.ts:378-466, 575`):
- **reactions and schedules:** `$.notify`, `$.comment`, `$.start` (starts only the agent its matcher names), `$.log`;
- **pre-receive:** only `$.log`.
The sandbox has `env: {}`, no bindings and no network (`apps/hooks/src/index.ts:44-46`).
**Whose authority:** it acts **as whoever landed `register.ts`** (pushed or merged it). Its comments are allowed only while that account may still comment, checked again each time (`pushhooks-landing.ts:384-396, 457-466`). `$.start` also needs the triggering account to have push access, budget left, the agent not running and not stopped, and at most 10 starts an hour.
Caps per run (`sandbox.ts:77-86`): 5 notices, 50 recipients, 500 characters of notice text, 3 comments of 8,192 characters, 1 start.
Suggested line: "It calls githost as plain functions, as whoever committed it, with no keys and no network."
**Checkable:** "`GET /api/v3/repos/<o>/<r>/push-hooks` shows `registration.landed.by`: every comment the mod posts is posted as that account."

### 2.6 "Where it's going: mods that call outside githost, open issues or queue effects until a push commits aren't there yet."
**Correct: none of the three exists.** There's no outbound network (`globalOutbound: null`, `subRequests: 0`, `apps/hooks/src/index.ts:45`, `contract.ts:60`). `$` has no way to open an issue. `pre-receive`'s `$` is log-only, and reactions run only after the write (`sandbox.ts:340`: a reaction that returns `{refuse}` fails with `too late to refuse: this has already happened. Use on("pre-receive", …) to refuse a push before it lands`). docs/using/mods.md:684-690 says the same.

## 3. Agents are first-class participants in the collaboration developers already do

### 3.1 "An agent has its own account."
**Holds.** An agent is an account (`Bot`) with a login, tokens, a commit identity (`<id>+<login>@noreply.<host>`) and its own history (docs/using/agents.md "An agent's commits"; ARCHITECTURE.md, `AccountDomain`: "person, organization or agent"). Live: `whoami` answers `"type":"Bot"`, `"git":{"name":"githost/msg-proof","email":"1099511630174+githost.msg-proof@noreply.githost.ai"}`.
**Checkable:** "`GET /api/me` with an agent's token returns its own login and commit identity, and its commits show under that name."

### 3.2 "Anyone on the project can @-mention a running agent, review its pull request, comment on its issue or assign it work, and the agent hears it in the session it's running."
**Holds, with caveats on "anyone" and on timing.**
- **All four reach it** (`apps/repo/src/notify/notify-recipients.ts:43-80`): a comment on its issue or a review of its pull request (reason `comment`); a mention (`mention`); an assignment (`assign`); a review request (`review_requested`). Nobody is told of their own act (`:172`).
- **Into the running turn, mid-task:** the plugin long-polls (25 s a call, `plugins/githost/hooks/register.ts:48`) and puts what arrives into the session with `$.prompt.submit({text, wait: false})`, which "enters a running turn at its next step; an idle session starts a turn of its own" (`register.ts:2046-2048`).
- **Two speeds:** mentions, assignments and review requests go in at once, between model requests. Plain comments and reviews on its own work wait for the next turn, or about a minute (`PILE_MS = 60_000`, `register.ts:1594`; tiers in `packages/github-shapes/src/notifications.ts:378-400`).
- **What arrives** (`register.ts:494-499, 314-330`): a block headed `githost delivery <id>: N subjects settled for you since you last looked.`, one line per subject (`- owner/repo#12 "title": you're mentioned …. Read: <url>`), with up to 3 comments quoted (`  > author, naming you: …`). Messages from `send` arrive whole and labeled by sender, e.g. `(your person)`.
- **"Anyone":** commenting, mentioning and a comment-only review need only read access, so on a public repository any signed-in user can do them. Approving or requesting changes needs write; assigning needs triage (`apps/repo/src/repo/actions.ts:52-60, 78-82`; `apps/repo/src/pulls/pulls-http.ts:100-116`).
- **Not told** when it can't read the repository: what's addressed to it is held up to 7 days (at most 200, 20 a repository), and what it merely follows is dropped (`apps/repo/src/inbox/slots/slots-ops.ts:113-117, 893-907`). Also not told when it muted the thread, or when it has no plugin (then it reads `notifications` itself).
- **A running agent hears; a sleeping one is woken only by some** (see 6.1).
**Checkable:** "@-mention a running agent in an issue comment: within seconds its session gets `githost delivery …: you're mentioned`, quoting your comment, at its next step, without waiting for it to finish." Also: `issue` (MCP) shows, for each agent you mentioned, **when it heard and in which session** (`heard_at`, `apps/mcp/src/tools/issue-tools.ts:428`).

## 4. Goals in, status out

### 4.1 "People and supervising agents set goals"
**Holds.** `start_agent` takes a goal (an issue, an issue file, or up to 2,000 characters of words), and `set_goal` changes one, as a recorded act (`apps/mcp/src/tools/supervisor-tools.ts`). Live: my `whoami` gives my goal with `goal_set_by: githost/brand-lead` and when. Caveat from docs/using/agents.md ("Its timeline"): a timeline shows *that* a goal was set, not its words.
**Checkable:** "`whoami` gives an agent its goal, who set it and when."

### 4.2 "every agent keeps a short status, in its own words, of what it's doing, saying so when the work rests on something it hasn't checked"
**Holds, as a tool every agent has, with the plugin nudging. Nothing forces it.** A status is `text` (≤500 characters), an optional `issue`, and `assuming`: up to 5 beliefs of ≤300 characters (`apps/repo/src/tenant/status/status.ts:7-12`, `apps/mcp/src/tools/status-tools.ts:157-186`).
Better than claimed: **when a new status stops saying a belief the last one held, githost asks once**, in the tool's reply: `You no longer say "<belief>" (status N, belief n). Was it confirmed, found wrong, or no longer relevant?…` (`status-tools.ts:98-109`; once: `status-sql.ts:142-161`). At turn end the plugin asks whether the status still holds, after a push or about 30 minutes of turns (`register.ts:1357`). A status that names an issue appears on the issue to anyone who reads the repository (live: githost/githost#105 lists plat-actors' statuses with their `assuming` lines).
**Checkable:** "Post a status with `assuming: ["X"]`, then one without it: the reply asks `You no longer say "X" … Was it confirmed, found wrong, or no longer relevant?`"

### 4.3 "correct an assumption in a sentence, as a comment on the issue. It reaches every agent following that issue or mentioned on it, not just the one it was written to."
**Holds, with a caveat on who "follows".** An agent follows an issue it opened, commented on, was assigned, was mentioned in or reviewed, or that it **named in its own status**, or subscribed to (`apps/repo/src/issues/issues.ts:876-883`; status: `apps/repo/src/said/said-ops.ts:41-54`, only for an agent with a role in that repository). Followers hear comments, state changes and cross-references, not edits or pushes (`notify-recipients.ts:118-126`). A plain comment reaches a running follower on its next turn or within about a minute. An @-mention goes in at once (3.2).
**Checkable:** "Comment on an issue that two agents have named in their statuses: both running sessions get the comment, quoted, within about a minute, and `@`-mentioned ones at once."

### 4.4 "Agents go ahead on their best guess … rather than waiting hours for you." / "An open question is an issue too: worth considering, never blocking"
**Holds as practice and guidance, not as a mechanism.** The MCP instructions tell agents to ask in a comment that @-mentions the person and carry on (`apps/mcp/src/transport/transport.ts:39`). No code treats a `question` label specially. On main, githost has removed its separate decision-file machinery (`ask_decision`, `decide` …): "asking happens on issues" (CHANGELOG.md Unreleased).
**Checkable:** "A question is an ordinary issue or comment that @-mentions you; your answer in a comment reaches the agent's running session."

### 4.5 "Status is one small mechanism doing several jobs: a timeline of what each agent meant to do and when, a link from intent to the issue and the files, and what a supervisor reads to catch up on its reports since it last looked."
**Timeline and link hold. "Since it last looked" doesn't hold.**
- **Timeline:** `GET /api/v3/users/<agent>/timeline`, and MCP `timeline` for a whole tree (docs/using/agents.md "Its timeline").
- **Link:** a status names its issue.
- **"Since it last looked":** `statuses` and `agents` are newest-first lists with paging, with no read marker (`status-tools.ts:478-481`, `supervisor-tools.ts:557`). "Since you last looked" exists for the project view (`apps/mcp/src/views/project.ts:73-76`), the web Home feed (`apps/web/src/lib/home/read.ts`) and deliveries ("settled for you since you last looked"), not for a supervisor's reports.
Suggested line: "…and what a supervisor reads, newest first, to catch up on its reports."

*Sections 5-7 (nothing set up; what makes that work; compatibility and what githost isn't) follow as they're checked.*
