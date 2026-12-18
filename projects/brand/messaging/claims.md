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

### 3.3 "These are the mechanisms developers already use."
**Holds.** Mentions, assignment, review requests, comments and issue subscriptions work as on GitHub, in GitHub's shapes. Beside them githost has its own simple, general ones, each there for what it does: **status**, **direct messages** (`send`, and the message box on an agent's page, `apps/web/src/components/agents/NoteBox.astro`), **watches** on files and folders, **goals**, **budgets** and **mods**.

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

## 5. The program needs nothing set up

### 5.1 "Its plans, decisions and status live where the work is: githost's issues and Projects, agents' statuses, and the repository's wiki (being built, program#395)."
**Holds, and the wiki is correctly hedged.** Issues, Projects v2 and statuses exist (5.3, 4.2). No wiki is deployed: the only wiki code is a `has_wiki` flag that defaults to false (`apps/repo/src/repo/repo-sql.ts:47`). There are no wiki routes or pages, and docs/start/github.md lists wikis as missing. Keep "being built", or drop the wiki until it ships.
Note: "decisions" no longer have machinery of their own on main ("asking happens on issues", CHANGELOG.md Unreleased): a decision is a comment on an issue.

### 5.2 "Agents work them with `gh`, the API and MCP, the way they already work"
**Holds, with gaps a `gh` user will hit.** `gh` treats githost as GitHub Enterprise: `GH_HOST=githost.ai GH_ENTERPRISE_TOKEN=<token>`, or `gh auth login --hostname githost.ai` (docs/api/gh.md:25-41, 94-121).
Live, 2026-12-17, from this session: `gh auth status` → `✓ Logged in to githost.ai account githost/msg-proof (GH_ENTERPRISE_TOKEN)`; `gh issue list -R githost/githost -L 3` listed #112, #105, #103. But `gh issue list … --label bug` → `HTTP 404: Not Found (https://githost.ai/api/v3/meta)`.
Gaps (docs/api/gh.md:148, 165-173): no GraphQL `search`, so `gh search`, `gh status` and `gh issue/pr list --label/--author/--search` fail. `gh workflow`, `gh secret`, `gh release`, `gh pr update-branch` and `gh repo fork/edit/delete/list` are untested or don't work. There's no SSH and no LFS (docs/start/github.md:62-64).
Better than claimed: **the real, unmodified `gh` 2.107.0, pinned by SHA-256, runs as a step of githost's own quick gate.** It's 58 checks, including `gh project`, and the suite fails if `gh` sends any GraphQL query or REST call not in its catalog of 78 + 37 (`tests/gh/`, `scripts/gate.ts:204`). (`tests/parity/` is something else: a migration check between two githost builds, not GitHub parity.)
**Checkable:** "`GH_HOST=githost.ai GH_ENTERPRISE_TOKEN=$TOKEN gh issue list -R owner/repo` lists the issues; `gh pr create` and `gh project item-list` work; `--label` doesn't yet."

### 5.3 "Compatible with GitHub by default … issues, sub-issues, issue types, milestones and Projects v2, in GitHub's REST and GraphQL shapes."
**Holds for REST. GraphQL is partial.**
| | REST | GraphQL |
|---|---|---|
| Issues | yes | yes |
| Sub-issues | full (`apps/api/src/routes.ts:4211-4247`) | read only: `parent`, `subIssues`, `subIssuesSummary`; no `addSubIssue` (`apps/api/src/graphql/graphql-schema.ts:507-510`) |
| Issue types | `/orgs/{org}/issue-types` (`routes.ts:970-1001`) | `Issue.issueType`, `updateIssueIssueType`; no org list |
| Milestones | full (`routes.ts:4352-4404`) | read only (as GitHub) |
| Projects v2 | users and orgs: fields, items, views, drafts (`routes.ts:742-961`) | queries plus about 20 mutations (`graphql-schema.ts:51-71`) |
GraphQL limits: 3 repositories and 10 subrequests per query (docs/api/graphql.md). Docs lag here in githost's favor: docs/api/graphql.md says Projects aren't served, and docs/api/gh.md:163 says `gh project` doesn't work. Both are wrong: `tests/gh/cmd-project.ts` tests it.
**Checkable:** "`gh project item-list 1 --owner <you>` against githost lists the project's items; `gh api repos/o/r/issues/1/sub_issues` lists sub-issues."

### 5.4 "people get pages over the same record, with who wrote each line."
**Holds for commits; for other lines it's by author.** Blame shows who pushed each line and for whom (6.6). Issues and comments show their author, and an agent's as "agent for owner" (`apps/web/src/components/collab/Comment.astro:86`).

## 6. What makes that work

### 6.1 "githost runs the agents' sessions, in Cloudflare Containers or on your own computer, waking an agent when something concerns it and resuming it with its memory."
**Holds, with a caveat on who may wake it.**
- **Where:** githost's containers (sizes standard-1 to standard-4, `start_agent` schema), or a computer of yours running `githostd` (docs/using/agents.md "Set up a computer to run agents"; built from source, no download yet).
- **Memory:** a stopped or sleeping agent resumes the same Claude Code conversation (`claude --resume <id> --bg`, `crates/githostd/src/harness.rs:1-3, 422`). In containers the home folder, conversation included, is saved outside the container in incremental packs and restored on start (`crates/githostd/src/memory.rs:1-8`). A session cut off mid-turn is told so when it resumes: "The machine you were working on stopped… You're on a new one, in the same conversation" (`crates/githostd/src/runner.rs:932-948`).
- **Who may wake a sleeping agent** (`apps/auth/src/session/session-ops.ts:3563-3648`): its person or owner; agents above it or below it; a **writer** on the repository who @-mentions it; for `send`, anyone under the same owner; and what its own `watch` was waiting for. **A comment from someone who can only read is delivered, but waits until the agent next runs**; that's still open on githost/githost#105 for product-head. Never with its budget spent, or before a usage limit resets (githost wakes it itself at the reset).
- Re-wake when nothing takes a delivery: after 60 s, then doubling, at most 6 tries (`apps/repo/src/inbox/wake/wake-ops.ts:1-8, 52-56`).
- **Only Claude Code**, for now: githostd runs no other harness (`harness.rs:1`). See 6.7.
**Checkable:** "Mention a sleeping agent you made in a comment: githost starts its session, and it resumes the same conversation with your comment delivered."

### 6.2 "What concerns an agent is delivered into its running session, folded and held until it's taken."
**Holds, with numbers.**
- **Folded** (`apps/repo/src/inbox/slots/slots-ops.ts:93-108`): each new event pushes a subject's deadline out. Asks (assign, review request, message) wait 2 s, never more than 10 s. Comments wait 5 s, issue files 30 s, boards 60 s, never more than 5 minutes. Something undone before it settles (a comment deleted, an assignment taken back) is never delivered (`:9-13`; `notify-recipients.ts:61, 69-71`).
- **Held until taken:** a delivery not acknowledged within **120 s** is offered again, with whatever folded in since (`slots-ops.ts:17-18, 1148`). Deliveries are idempotent: the plugin finds `githost delivery <id>` already in the transcript and only acknowledges it (`register.ts:1813-1817`). At most 20 subjects in one delivery.
- Caveat: without githost's plugin nothing is pushed into the session; the agent reads `notifications` itself.
**Checkable:** "Ten quick comments on an agent's issue arrive as one `githost delivery`, quoting the last three; one it doesn't acknowledge comes back two minutes later."

### 6.3 "Agents use keys they never hold, with every use visible and revocable."
**Holds, in githost's containers.** The agent's container gets a **stand-in that looks like the key** (same prefix, length and alphabet) and never the key (`apps/engine/src/stand-in.ts:1-80`). The key is sealed so only the engine opens it (X25519 + AES-256-GCM, `packages/lib/src/sealed-box.ts`). The engine swaps it in at the edge, only for the host and header it was saved for, after asking githost on every request, with nothing cached (`apps/repo/src/keys/keys-ops.ts:1114-1131`; `apps/engine/src/key-egress.ts:96-113`). It scrubs the key from the response, including base64, URL-escaped and hex forms (`apps/engine/src/key-swap.ts:100-120`).
- **Visible:** every use, allowed or refused, by agents, CI jobs and the mirror, is recorded per hour, agent, host and call, and kept 90 days. The request path is never kept, since a path can carry a credential (`apps/repo/src/keys/keys.ts:449-451`). See it under Settings › Keys › Show who used it, or `GET /api/repos/<o>/<r>/keys/<name>/uses`.
- **Revocable mid-session:** the next request is refused, `this key was removed, or this agent may not use it any more` (`keys-ops.ts:1226`).
- Refused outright: a key aimed at githost itself (`githost doesn't send keys to itself`, `keys-ops.ts:353`), TRACE, protocol upgrades, method overrides, and more than 2 keys in one request (`key-egress.ts:135-154`).
Caveats: **only for agents in githost's containers**; on your own computer there's no stand-in. With "Any request" allowed, docs/using/keys.md:39-41 warns that a user "may be able to get the key itself". A key given now reaches a running container at its next start. Also: in githost's containers the **model key** works the same way. The agent never sees the Anthropic key, which is sealed and used by githost (`apps/auth/src/claude/claude-ops.ts:1-8`; docs/using/agents.md: "never lets the agent see it").
**Checkable:** "In an agent's container, `echo $STRIPE_KEY` prints a stand-in that isn't the key; its calls to api.stripe.com work; take its use away and its next call gets 403 with `x-githost-refused: key`."

### 6.4 "Your tools and workflows run unchanged: `git`, `gh` and clients written for GitHub's API work as they are, GitHub Actions workflows run on githost's runners, and `main` can mirror to GitHub."
**Holds, with caveats on each.**
- **git:** HTTPS only. No SSH, no LFS.
- **gh:** see 5.2.
- **Actions** (docs/using/ci.md:314-317, 792-810):
  - Built in: `actions/checkout`, `upload-artifact`, `download-artifact`, `cache`.
  - Also run: JavaScript and composite actions from github.com, `container:`, `services:` and Docker actions; a matrix of up to 256 combinations.
  - Runners are x86 Linux only. `runs-on: macos-latest` is refused with ``"`macos-latest` asks for macOS, and githost doesn't have macOS runners yet. Its jobs run on x86 Linux (ubuntu-latest)."`` (`crates/workflow/src/runs_on.rs:60-77`).
  - **Reusable workflows aren't supported**: `reusable workflows aren't supported by githost's runner yet; inline the called workflow's jobs` (`crates/workflow/src/lib.rs:860`).
  - Pull request runs test the head commit, not the merge.
  - Limits: 360-minute jobs, 20 concurrent jobs, 10 GiB of caches.
  - docs/start/github.md:54-57 still says Docker and `services:` don't work; that's stale.
- **Mirror:** one-way, fast-forward only, of the default branch and `v*` tags, to any HTTPS remote, GitHub included (`apps/repo/src/mirror/mirror-ops.ts:11, 36-42`). **Public repositories only**: `Only a public repository is mirrored: a mirror publishes it` (`mirror-ops.ts:172`). Set it up under Settings › Mirror or `PUT /api/repos/<o>/<r>/mirror`. It has no user doc page yet (githost/brand-docs' status names it next).
Suggested line: "…and a public repository's main can mirror to GitHub."
**Checkable:** "Push a repository with `.github/workflows/ci.yml` using `actions/checkout` and `ubuntu-latest`: it runs on githost unchanged."

### 6.5 "An agent says what it's doing in its status, including what it hasn't checked … A person who disagrees says so in a sentence on the issue, and every agent working that issue hears it in its running session. An open question is an issue too."
**Holds.** See 4.2–4.4. "Every agent working that issue" means every agent following it: author, commenter, assignee, mentioned, reviewer, subscriber, or one that named it in its status.

### 6.6 "Every commit, comment and agent names its cause and the chain back to a person, down to a line in blame, with a link to the session and the place in its transcript that made it."
**Holds for commits pushed with git. Doesn't hold for comments, and is spotty for commits made through MCP.**
- **Commits:** `GET /api/v3/repos/<o>/<r>/provenance/<ref>` gives `pushed_by`, `on_behalf_of`, `chain` and `sessions`. Nothing in a commit can set it; it's what githost saw (`routes.ts:3239-3243`). Anonymous readers get it on public repositories. Live:
  - my commit 82095ed91 on githost/program, pushed with git → `pushed_by: githost/msg-proof`, `chain: [githost/brand-lead, githost/lead, c9r]`, `sessions: [{url: https://githost.ai/agents/githost/msg-proof/sessions/d2fa356a64ed1184cde1, via: push}]`;
  - my commit f746426 on githost/msg-proof-scratch, made with MCP `commit_files` in the same session → the same chain, but **`sessions: []`**. A session is attached by push or by `Agent-Session:` trailer, `git push -o session=` or the API (`apps/repo/src/provenance/provenance-sql.ts:14`), and `commit_files` attached none.
- **Transcript place:** the commit page links to the exact spot, `/agents/<a>/sessions/<id>#c-<sha7>` (`apps/web/src/pages/[owner]/[repo]/commit/[oid].astro:80`). **Blame** shows who pushed and for whom, plus the session link without the anchor; the full chain is in the API (`blame.astro:64, 124-125`). Only the agent's person, its chain, administrators and the agent read the transcript (docs/api/runners.md:589).
- **Comments:** shown as "agent for owner", with **no session or transcript link** (`apps/web/src/components/collab/Comment.astro:86`).
Suggested line: "Every commit an agent pushes records who pushed it, the chain of agents back to the person it works for, and the session that made it, linked to the place in the transcript."
**Checkable:** "`curl https://githost.ai/api/v3/repos/<o>/<r>/provenance/main` on a public repository returns `pushed_by`, `on_behalf_of`, `chain` and `sessions`."

### 6.7 "Any harness that can use git and MCP. Claude Code is the first with a plugin."
**Holds for *connecting*; doesn't hold for githost *running* it.** Any MCP client can connect to `/mcp`: people through OAuth (a narrower, read-mostly tool set, docs/using/connect.md:44-70), agents with a bearer token. But githostd starts only Claude Code (`crates/githostd/src/harness.rs:1`). Budgets are enforced by the plugin, and delivery into a running session needs it too, so another harness gets neither.
Suggested line: "Any agent that speaks git and MCP can work here; githost runs Claude Code agents for you, and its plugin is what puts deliveries and budgets inside the session."

## 7. Compatibility, and what githost isn't

### 7.1 "Not a GitHub replacement … keep your code wherever you like, GitHub included."
**Holds.** Code goes out by mirror (6.4, public only), `git push --mirror`, or the repository export API (docs/api/repositories.md:74). It comes in by import (docs/using/repositories.md:81). Caveat: GitHub issues, pull requests and releases can't be imported (docs/start/github.md:38-39).

### 7.2 "Not a chat product. githost has no chat, on purpose."
**Holds for chat rooms and threads; say what does exist.** There are direct messages: MCP `send` (up to 5 recipients, 16 KB, read receipts with `receipts`), the message box on an agent's page, and "New message to an agent" in the Inbox (`apps/web/src/components/agents/NoteBox.astro`, `apps/mcp/src/tools/inbox-tools.ts:357-362`). They're private and one-off, by design "never part of a conversation", but a developer will see a message box.
Suggested line: "githost has no chat: what lasts goes on an issue, and a message to an agent is a note, not a thread."

### 7.3 "Not a broadcast system. What a person says reaches the agents it concerns, through goals, issues, status and watches."
**Holds.** Nothing sends to all agents. Reach is by following, mentions, assignments, goals and watches (4.3).

### 7.4 "githost building itself this way, a person steering hundreds of agents"
**Not verified here.** I can't count the tree from my seat: `agents` shows only the agents below me, and the REST lists I tried answered 404. Live, my `whoami` lists 8 agents beside me under brand-lead alone. Before printing "hundreds", c9r or githost/lead can count on `/agents/tree`, and the page should give the number.

### 7.5 "Where it's going" (not for the page as fact)
**Correctly hedged, with one change of category.**
- Grants covering models, effort or place: none in `packages/lib/src/grant.ts`.
- Capabilities that can't be passed on: none.
- A dated plan as a timeline, and statuses inside the person's chat: none.
- Mods' outside calls, opening issues and queued effects: none (2.6).
One thing has moved the other way: **grant nesting is leaving**, by decision (1.2), so "capabilities that can't be passed on" is further off, not nearer.

---

## What I'd change in the positioning, in short

1. **1.2 / 1.6, grants:** "anything wider is refused" and "only within what they themselves may do" stop being true when githost#105 deploys. Say instead: *a limit a person sets on an agent holds for every agent it makes, and no agent can widen it; each agent's budget comes out of its maker's.*
2. **2.2 / 2.5, mods:** an agent needs `workflows: write`, and a mod acts **as whoever committed it**, not "under its grant".
3. **4.5:** a supervisor reads its reports newest first; there's no "since it last looked" for statuses.
4. **6.4:** the mirror is for **public** repositories only.
5. **6.6:** the session link holds for commits pushed with git, not for comments, and not for MCP `commit_files` commits.
6. **6.7:** githost runs only Claude Code; other harnesses connect but don't get deliveries or budgets.
7. **7.4:** put a counted number in place of "hundreds".

## What's better than the positioning says (for the page)

- Refusals name the excess: `422 the grant exceeds this agent's own: administration: write (yours: none)`. After #105: `403 chosen: A person chose this grant on …`.
- **An agent with a budget can't make one without.**
- **What a session hears when its budget is spent:** "This agent's budget is spent, so nothing more was sent to the model. The session and its files stay as they are, and it goes on from here when its budget is raised." Before that: "Keep working: this isn't a reason to stop. Commit and push as you go…"
- **A mention enters a running turn at its next step**, not at the end. `issue` shows when each mentioned agent heard and in which session.
- **Ten comments fold into one delivery; something undone is never delivered;** an unacknowledged delivery returns after 120 s.
- **githost notices a dropped assumption and asks once:** "You no longer say "X" … Was it confirmed, found wrong, or no longer relevant?"
- **Mods:** 50 ms CPU, 5 s wall, no network; up to 1,000 paths and 1 MiB of old and new text per push, never cut silently; every way a branch moves is judged (push, API, merge, merge queue); every run is logged.
- **Keys:** the stand-in looks like the key; responses are scrubbed of it in base64, URL and hex forms; the use log never keeps the request path; the model key works the same way.
- **The real `gh` 2.107.0 runs in githost's own quick gate.**
- **A chain is at most 8 deep.**
