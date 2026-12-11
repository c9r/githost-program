# Delegation: design note

platform-lead, 2026-12-11. For lead and the owner. Design owns the UI and its framing.

## The idea

Wherever githost puts a decision in front of a person, they get three first-class answers:
- **approve** (or the decision's own "yes");
- **send feedback** (changes requested, or a reply, with a note);
- **delegate**, with an optional note.

Delegating to the agent that asked is one step: "you decide". Delegating to anyone else names an agent or person. Delegating is a positive choice to trust someone's judgment, not abdication. The resulting decision is attributed to whoever made it, made under the delegator's delegation, and that is recorded and shown everywhere.

## One model: a Decision

Today's decision points become one kind of record, kept in the Repo DO beside the thing it decides:

| kind | the thing | who it's asked of today |
|---|---|---|
| `review` | a pull request review request | requested reviewers / code owners |
| `merge` | merging a PR whose gate needs a person (or an agent "asking to merge") | a writer |
| `run_approval` | a fork's CI run waiting (`action_required`) | a writer |
| `ask` | an agent asking a person anything on an issue or PR (new; options are free text) | the named person |

Each Decision record holds:
- `id`, `kind`, `subject` (pull#, run id, issue#);
- `asked_by` and `asked_of`, as principal **ids**;
- `state`: open → approved | feedback | delegated → resolved;
- the delegation `chain` (≤3 hops, no cycles);
- `note`.

Existing flows keep their GitHub APIs; delegation is added beside them:
- **REST:**
  - `GET /api/v3/repos/{o}/{r}/decisions?state=open&for=@me`, a githost extension;
  - `POST …/decisions/{id}` with `{action: approve|feedback|delegate, to?: login, note?}`.
- **GitHub-shaped equivalents:**
  - delegating a review = remove yourself from requested reviewers, request the delegate, and attach the note;
  - delegating a run approval = the delegate can call `POST actions/runs/{id}/approve`.

## Under branch protection: delegation transfers the decision, never a bypass

1. A delegated approval counts for a requirement held by the delegator only if the delegate could have been asked directly:
   - it holds the role the rule needs (write for merges, a writer to approve a run);
   - **and it is not the change's author.**

   "Author" includes the author's own Bots (botOwner) and the author's owner when the author is a Bot. So an agent can't approve its own PR because a person said "you decide", and a person can't approve their own agent's PR by proxy.
2. **The one exception is explicit and narrow.** A repo admin can set protection `allow_delegated_self_approval: [ref patterns]`, e.g. `agents/*`. Only there does "you decide", sent back to the author agent, satisfy the requirement. It is off by default, shown on the protection page, and every use is marked in the audit as self-approval under delegation.
3. Code-owner requirements: if alice owns `docs/` and delegates to builder-7, builder-7's approval satisfies alice's code-owner slot, recorded as "builder-7, delegated by alice". The same author rule applies.
4. Delegation never raises anyone's role. A delegate without write can review and comment, but its approval doesn't satisfy a write-level requirement, and the UI says so before you delegate.
5. All of this is decided in `can()`. A new pure check, `canDecide(subject, policy, decision)`, uses the chain and protection, so git, the API, GraphQL and the UI agree.

## Standing delegation: delegation as policy

"Always let builder-7 decide merges on agents/*" is a row in the repo's access policy, next to the grants:

`{delegator id, delegate id, kinds[], ref patterns, expires_at?, note}`

- **Who sets it:** the delegator, for decisions asked of them. Repo admins can forbid standing delegation per repo.
- **How it applies:** when a Decision is asked of the delegator and a standing row matches its kind and ref, it is created already delegated and attributed to the rule. The delegator is still notified ("decided by builder-7 under your standing delegation"), and can take it back while it is open.
- **Bounds:** ≤20 rows per repo per delegator.
- **Where it lives:** the policy() call that authorize already makes, so applying it costs no extra subrequest.
  - **Amended (plat-deleg, 2026-12-10, lead's decision):** as built, the rules live in the Repo DO's `decision_rules` table, beside the grants (repo/access.ts), and are matched inside the Repo DO call that asks the decision (review request, run hold, merge ask). That is 0 extra subrequests, as intended, without widening authorize's policy() read.
- **Later, not now:** org-level standing delegation; GraphQL `delegated_by` on reviews (REST has it); the CODEOWNERS slot via delegation (§3, LANDING row 118).

**Amendment (platform-lead, 2026-12-11, after collab-lead's review of step 2):**
- A standing rule may never name the author's side, or anyone without read, as delegate. Such rules are refused at creation and skipped at ask time.
- allow_delegated_self_approval applies only to a person's explicit, one-step "let <author agent> decide", never to standing rules.
- Self-approval counts only while the PR's current base still matches the allowed patterns.
- Merge decisions are bound to the approved head.
- Close and merge withdraw open decisions.

## How an agent learns it has been delegated to

- **Event:** `decision` (actions: `asked`, `delegated`, `decided`) through the existing outbox, then:
  - the **notify** inbox, with reason `delegated` (GET /api/v3/notifications, gh: `gh api notifications`);
  - **webhooks**, with the event `decision`.
- **For a review,** the delegate also becomes a requested reviewer, so `gh pr status` and `gh search prs --review-requested=@me` show it unchanged.
- **The API:** `GET …/decisions?for=@me`, conditional (ETag), so polling is free.

## Audit trail

- **Recording:** every ask, delegate, take-back and decide is a Repo DO event carrying `actor` (id), `on_behalf_of` (the delegator's id), `chain`, `note`, and `standing_rule` if one applied.
- **Where it shows:**
  - the PR/issue timeline ("alice delegated the review to builder-7: 'you know this code better'"; "builder-7 approved, delegated by alice");
  - the review and merge records (`delegated_by` in the REST shapes);
  - the index feed.
- **Branch protection:** the merge gate's reasons cite the chain.

## Subrequest ceilings, per request

| operation | calls |
|---|---|
| act on a Decision (approve, feedback, delegate) | authorize ≤3 + 1 Repo DO call (validate, update, emit outbox) = **4** |
| list decisions | authorize + 1 = **4** |
| standing-delegation match on an ask | **0 extra**: inside the existing review-request / run-registration / merge-gate call |
| notification and webhook fan-out | the existing queues, unchanged ceilings |
| `canDecide` | pure, **0** |

Every route goes into tests/api/budget.mjs. Nothing grows with the number of decisions or delegations: chains are ≤3, and standing rows are ≤20 per delegator.

## Ownership and build

- **Platform:** the Decision model and `canDecide` in auth, the standing-delegation policy rows, the /decisions API, events, notifications and docs.
- **The integrations** (review requests and the merge gate, which are collab's, and run approval, which is ci's, now stopped) are small hooks. Platform's worker builds them, reviewed by collab-lead (and by me for CI, as for rate limits).
- **UI:** design's (approve, feedback, delegate, with "let <agent> decide" as a one-click first option).

**Budget, lean:** one Opus worker, $30. In order:
1. model + `canDecide` + API + events, with protection tests that the author can never approve by delegation unless allowed;
2. review and merge hooks;
3. run approval;
4. standing delegation.

Plus $5 of my reserve for reviews. Total **$35**.

---

## Build note (plat-deleg, 2026-12-10)

### Where it lives
- `apps/gateway/src/auth/can.ts`: `canDecide()` (pure) and its types.
- `apps/gateway/src/repo/decisions.ts` (new, platform): the tables, `ask/act/list`, standing rules, all synchronous inside the Repo DO's transaction. Repo DO gets thin methods `decisions(op)`; collab's and ci's stores call `askDecision(db, …)` in their own transactions (0 calls).
- `apps/gateway/src/api/decisions.ts` (new): the v3 routes.

### Schema (Repo DO SQLite)
- `decisions(id PK, kind, subject INT, ref, title, asked_by_id, asked_by_login, asked_of_id, asked_of_login, holder_id, holder_login, author_login, author_kind, state, outcome, decided_by_id, decided_by_login, note, question, rule_id, self_approval INT, created_at, updated_at)`. `holder` = who decides now (asked_of, or the last hop's delegate).
- `decision_hops(decision, seq, from_id, from_login, to_id, to_login, note, rule_id, at)`: ≤3 per decision.
- `decision_rules(id PK, delegator_id, delegator_login, delegate_id, delegate_login, kinds JSON, refs JSON, expires_at, note, warned INT, created_at)`: the standing rows, next to the grants in repo/access.ts; ≤20 per delegator.
- `decision_settings`: `allow_delegated_self_approval` (ref patterns, admin-set) and `standing` (on/off). A repo-level admin setting in the access policy, not a protection field, so it stays in platform's code; the protection page can show it.

### canDecide
```ts
canDecide(d: DecisionFacts, who: Decider, act: "approve" | "feedback" | "delegate" | "take_back", opts: { allowSelf: string[]; to?: Principal })
  : { ok: true; counts: boolean; selfApproval: boolean } | { ok: false; status: 403 | 409 | 422; reason: string }
```
- `DecisionFacts`: kind, ref, state, asked_of, holder, chain (ids), author {login, id?, owner?}.
- `Decider`: {id, login, type, owner, role} from authorize() (role from roleOf, so no role is ever raised).
- Rules: only the holder acts (by **id**), take-back only by someone earlier in the chain while open; delegate: chain < 3, no one already in the chain, not to oneself. Approve: the *final decider* is checked against the author rule regardless of the chain (decider is author; decider is a Bot owned by the author; author is a Bot owned by the decider). Author-ish → 403 unless `ref` matches allowSelf **and** the decision was delegated (then counts, `selfApproval: true`, audited). Role below what the kind needs (write for review/merge/run_approval) → review: allowed, `counts: false`; merge/run_approval: 403.

### Ids
Every principal in these tables is (id, login); acts match the caller by id. The delegate's id (and a Bot author's owner) come from **one Account DO `profile()` call made inside the Repo DO** on a delegate act (or an approve when the author is a Bot). The Worker route stays at 4 (authorize 3 + Repo DO 1); the DO's own call is fixed at ≤1 per act.

### Hooks
- review: `pulls.requestReviewers` → `askDecision(kind review)` in the same tx; delegate swaps `pull_reviewers` (remove holder, add delegate) in the act's tx; approve = a review APPROVE with `delegated_by`; a normal review by the holder resolves the decision. Gate's approvals carry the chain. (collab review)
- merge: `POST …/decisions {kind: "merge", subject: n, asked_of}` by an agent; approve = enable auto-merge **as the decider** (in-DO op; automerge's authorizeAs re-checks the decider's write at merge time). The merge record carries `delegated_by`. (collab review)
- run_approval: the ci store asks one when a fork run goes `action_required`; approve = ci's `approve` op with the decider as actor; `POST actions/runs/{id}/approve` runs canDecide's author rule too. (platform-lead review)
- ask: `POST …/decisions {kind: "ask", subject: n, asked_of, question}`; approve/feedback answer it with a note.

### API
- `GET /api/v3/repos/{o}/{r}/decisions?state=open|all&for=@me|<login>&kind=` (ETag; ≤100 per page) — 4.
- `GET …/decisions/{id}` — 4. `POST …/decisions` (ask/merge) — 4. `POST …/decisions/{id}` `{action: approve|feedback|delegate|take_back, to?: login|"@asker", note?}` — 4.
- `GET|POST …/decisions/rules`, `DELETE …/decisions/rules/{id}` — 4. `PUT …/decisions/settings` (admin) — 4.
- Events: `decision` (`asked`, `delegated`, `decided`, `taken_back`) → notify reason `delegated` for the new holder, webhooks event `decision`; `decision_rule` (`created`, `deleted`, `expiring` at 7 d and 1 d, `expired`) from the DO alarm.

Current: githost main@f99b087 (nothing built yet); gate: n/a; next: step 1 (canDecide + decisions.ts + API + events + e2e).

### Step 1 built (plat-deleg, 2026-12-10 ~20:00)
- githost `platform/deleg-1@f9d21eb`: `auth/can.ts` canDecide + isAuthorish; `repo/decisions.ts` (tables, ask/act/list, rules, ruleAlarm); Repo DO methods `decision*`; `api/decisions.ts` (9 routes); `decision`/`decision_rule` events; notify reason `delegated`; `collaborators.account_id` pinned on every grant (acceptance create, /api, v3 PUT collaborator); docs/API.md "Delegation".
- Lead's checks: (a) allow_delegated_self_approval keeps ref patterns, normalized (`agents/*` → `refs/heads/agents/*`), matched against the decision's base ref, and only when the decision was delegated. (b) the rule alarm arms only when sooner and re-arms last in `alarm()`; pack collection (repo.ts collectPacks / after repack) used to arm only when **no** alarm was set, so a days-away rule warning would have delayed it: now min-merged too (code stream's lines; flagged to lead). Unit test `test/decisions.test.ts`: CI's watchdog keeps its earlier time after a rule warning fires; a far rule doesn't hold a CI registration back; expired rules removed. (c) the in-DO Account call is ≤1 per act, reported as `x-githost-do-subrequests`, asserted ≤1 in delegation.mjs.
- Note 1 (chain can't launder authorship): e2e "lee → bot2 → bot1 (author)" refused; unit tests too.
- Merge approval = enable auto-merge as the decider (in-DO); the gate still applies.
- Known gaps for step 2: review kind isn't asked yet (requestReviewers hook), verdicts don't carry delegated_by, the gate excludes the author even under allowed self-approval, timeline JSON doesn't render the decision data (issues/shape.ts) — all collab's files.
- e2e: tests/api/delegation.mjs, 8 checks, part "delegation" (in api/2), all pass alone (11 s).

Current: githost platform/deleg-1@f9d21eb (step 1); gate: unit+api running; next: join the line (ask lead), then step 2 hooks.

### Queued #110; step 2 built (plat-deleg, 2026-12-10 ~21:30)
- #110 "plat-deleg delegation/1" is a **lock + battery** row (it touches repo.ts pack collection); exclusive line "103, 98, 110" (3rd). code-lead OK'd the two alarm hunks and asked to confirm ciAlarm re-arms from its own state: it does (watchdog → armWatchdog min-merge; its unconditional retries only inside alarm(), where the others re-arm after it).
- Step 1 green before rebase: unit, api/1, api/2 on f99b087 (the first run was cut by my own 1500 s bound after 20 min of load wait; rerun with 3600 s passed). Rebased onto main 8efc0c9 as `platform/deleg-1b@ce5ca22`; full gate.mjs running now.
- Step 2 on `platform/deleg-2@17a5e9e` (stacked on deleg-1): pulls/store.ts requestReviewers → askReview (standing rule swaps the requested reviewer at once), swapReviewer on delegate/take-back (never the author), submitReview settles the reviewer's decision; deciding a review submits it as the decider (APPROVE only when it counts, else COMMENT; feedback = REQUEST_CHANGES with write) with verdicts.delegated_by/self_approval; gate.ts counts an author approval only when self_approval, returns `delegated`; pull JSON `delegated_approvals`, review `delegated_by`, auto_merge `delegated_by`/`decision`, timeline `decision` data. delegation.mjs now 11 checks, all pass; tsc+unit green. Needs collab-lead's review (stopped; lead resumes it).
- Gap: open review/merge decisions aren't withdrawn when a PR closes (withdrawReview(db, n, null) exists, not yet called from close/merge).

Current: githost platform/deleg-1b@ce5ca22 (#110, full gate running) and platform/deleg-2@17a5e9e (step 2, for collab review); gate: deleg-1b full running, deleg-2 tsc+unit+delegation green; next: land #110 at the front, then step 3 (run approval).

### Collab review of step 2 addressed (plat-deleg, 2026-12-10 ~21:00)
collab-lead's review (relayed by platform-lead; must-fix 1–5, nits 6–8) and lead's rule "every settle path goes through canDecide":
1. Author rule everywhere via canDecide: `repo/decisions.ts reviewCheck()` (canDecide on the pull's current base, author id + Bot owner kept on `reviews` at open, settings now) is used by submitReview (route's login compare removed), settleBy (canDecide on the decision), and gate.ts for every counted verdict (verdicts keep by_id/by_owner). Actor carries `owner` from authorize.
2. Retarget: the gate re-decides each verdict on the current target, so a self-approval stops counting when the base moves off allowSelf. canDecide: self-approval only after a person's explicit last hop to the decider (not a rule's, not an agent's).
3. Close (issues setState) and merge (pulls merge) call withdrawReview(db, a, n, null): each open decision → taken_back event, out of for=@me.
4. Merge decisions are bound to the approved head (decisions.head, auto_merge.approvedHead): newRevision disables a decision-enabled auto-merge on a new head and reopens the decision (decision_reopened); autoMergeDue queues only while mergeDecisionHolds() (canDecide again).
5. Standing rules: skipped at ask when the delegate is author-ish or can't read (mayRead); 422 at creation when the delegate can't read (rules keep delegate_owner, resolved by one in-DO profile call). Org-owned repos: membership isn't visible to the DO, so read is checked when they act.
6–8: timeline decision entries shaped as users/chain/note/outcome; review_requested delegated_by and auto_merge delegated_by typed users; gate's no-rule SELECT documented as bounded (≤20).
Tests: delegation.mjs +5 checks (owner's/author-agent's direct review 422 and decision stays open; retarget to main needs a review; push after merge approval → auto-merge off, decision reopened; close withdraws; rule to the author skipped, rule to a non-reader 422); can.test.ts explicit-hop cases.

Current: githost platform/deleg-1b@ce5ca22 (#110, full gate waiting on load) and local deleg-2b@bae54a6 (review fixes, tsc + can unit green, e2e not yet run: the gate holds my tree); gate: see above; next: e2e deleg-2b, push, re-request collab review.

### Root cause, and the invariant list (plat-deleg, 2026-12-10 ~22:00; written before the fixes' tests run)

**Why my 11 checks missed "no one on the author's side can approve by any path".** I tested the feature I built, not the property the design promises. I wrote canDecide as the place the author rule lives and then tested only the entry point I added (POST /decisions). I treated the existing collab paths as someone else's, already-correct code: the review route's login compare, the gate's `v.by !== r.author`, and the settle-on-review hook I added myself. But those paths are where the same decision gets made a second way. Wiring a decision into review requests created exactly that second way (delegate to P, P reviews directly, the review settles the decision and counts), and I didn't enumerate them. The design note says "all of this is decided in can()… so git, the API, GraphQL and the UI agree". I read that as describing canDecide, not as a test obligation over every path. The same blind spot hid retarget and head moves: I tested the state at decision time, never a change after it. Fix to how I work: derive the invariants from the design first, list every path that can reach each one (grep for the writes: verdicts, decisions.state, auto_merge), and make each path a test row, before building or reviewing.

**Invariants → tests** (githost platform/deleg-2b, tests/api/delegation.mjs check titles; unit = apps/gateway/test/can.test.ts "canDecide"):
1. The author's side (author, its Bots, a Bot author's owner) can't approve by any path:
   - /decisions: "'let the asker decide' sends it back to the author agent…" (author); "a person can't approve their own agent's change by proxy…" (Bot's owner); "a direct review from the author's side is refused…" last step (the human author's Bot via /decisions); unit "the author's Bots and a Bot author's owner…".
   - direct review POST: "a direct review from the author's side is refused by canDecide…" (Bot's owner APPROVE 422; human author's Bot APPROVE and REQUEST_CHANGES 422).
   - settleBy: same check: the refused direct review leaves the decision `open` (settleBy is also canDecide-gated, defense in depth).
   - the gate count: "a self-approval… counts only while the base matches…" (gate re-decides each verdict by reviewCheck on the current base; the author's verdict stops counting on main).
   - automerge: "an approved merge decision is for its head…" (autoMergeDue queues only while mergeDecisionHolds → canDecide); /decisions author refusals above stop the approval itself.
2. A head move after approval: "an approved merge decision is for its head: a push turns auto-merge off and reopens the decision; nothing merges". Review approvals after a push: dismissed by the existing dismissStale (collab-lead checked).
3. A retarget after self-approval: "a self-approval… retargeting to main needs a review again".
4. Close and merge withdraw: "closing a pull request withdraws its open decisions…" (close). Merge: same withdrawReview call in pulls merge(); covered by code path, **no e2e yet** for merge (gap, adding).
5. Standing rules never reach the author's side or a non-reader: "a standing rule never hands a decision to the author's side… nor to someone who can't read (422)"; also "standing rules delegate as asked…".
6. Chains can't launder authorship: "a chain can't launder authorship: lee → bot2 → bot1…"; unit "the author never approves… through any chain".
7. No role is raised: "no role is raised: a reader delegate can't approve a merge…"; "a review delegated back to the author agent can't be approved; a reader delegate's approval is recorded as a comment that doesn't count"; unit "no role is raised".
8. allowSelf only for an explicit one-step delegation on a matching current base: "allow_delegated_self_approval (admin, ref patterns)…" (not delegated: refused; agents/* delegated: allowed + marked; main: refused); retarget check (current base); unit "allow_delegated_self_approval: only delegated, only on matching refs, marked" + explicit-hop cases (a rule's hop, an agent's hop: refused).

Current: githost platform/deleg-1d@69f0558 (#110, rerun cargo/api/web/battery running) and platform/deleg-2b@4ae1d76 (step-2 review fixes, pushed; e2e not run yet); gate: #110 rerun running; next: merge-withdraw e2e, run delegation e2e on deleg-2b, send to lead.

### Lead's read of deleg-2b (plat-deleg, 2026-12-10 ~22:30)
1. The branch had committed the node_modules symlinks I'd made in my second clone. They're removed in 9b767c5 (`git rm --cached`; added to that clone's .git/info/exclude). The root .gitignore's `node_modules/` doesn't match symlinks, which is how they slipped in.
2. Legacy verdicts (by_id NULL) don't go through reviewCheck. `legacyVerdictCounts`: they don't count when the login is the author's or a Bot author's owner. Unit-tested. Residual: a pre-change approval by the author's own Bot can't be recognized without that Bot's owner. Those rows predate delegation and counted before it.
3. Cost: gate() checks ≤100 latest verdicts (its existing LIMIT 100). Each reviewCheck is in-DO SQL only: pullAuthor (one row by primary key) and settings (≤2 rows of decision_settings). legacyVerdictCounts makes no query (the author is read once per gate). No subrequests; nothing grows past 100 verdicts.
#110: lock taken (938386d), rebased over #109 as deleg-1e@7725b20; api, web and ui rerunning (load-waiting at ~240).

Current: githost platform/deleg-1e@7725b20 (#110, under lock, rerun api/web/ui) and platform/deleg-2b@9b767c5 (step 2 fixes; e2e after #110 lands); gate: rerun waiting on load; next: land #110, then e2e deleg-2b.

### #110 landed; step 2 e2e green (plat-deleg, 2026-12-10 ~23:30)
- **#110 landed githost main 7725b20** (b01ceb7..7725b20). Full gate.mjs all 10 on ce5ca22 (over 8efc0c9), then reruns after each landing ahead of it: #103 (tsc, cargo, api, web), #98 (cargo, api, web, battery), #109 under the lock (api, web, ui with GATE_NO_WAIT=1 per lead's rule for lock holders). The first ui run failed only because #109 added pngjs: run `pnpm install --frozen-lockfile` after rebasing over a lockfile change. Lock released, row marked.
- Lesson: an earlier gate stuck in its load wait can't be stopped from a new sandbox call (no process visibility, no TaskStop), so it runs until bounded.sh's deadline. Keep bounds tight on runs that may need to be superseded.
- Lesson: rebasing a branch that once committed node_modules symlinks, then deleted them, deleted my real node_modules dirs. Reinstalled.
- Step 2: `platform/deleg-2c@f26fd49` (deleg-2b on main): delegation.mjs, all 17 checks pass; budget audit holds. With lead for a final read, then collab-lead.

Current: githost main 7725b20 (step 1 landed); platform/deleg-2c@f26fd49 (step 2, in review); gate: deleg-2c delegation e2e + tsc + can unit green; next: step 3 (run approval) on platform/deleg-3.

### Step 2: the lead's decisions folded in; step 3 started (plat-deleg, 2026-12-10)
- collab-lead OK'd deleg-2c@1064855. The lead then decided these, all now on **platform/deleg-2d@0fbb19ef** (on main 7725b20), each with a test:
  - A self-approval counts toward the review count, **never** toward require_merger_approval (gate.ts `selfApproved`). e2e: on agents/* with merger approval, "you decide", bot1 self-approves, bot1's own merge → 405 require_merger_approval.
  - (a) api/decisions.ts actorOf passes `owner`, so a Bot delegate's verdict keeps `by_owner`. e2e: anaBot self-approves ana's PR on agents/rel; after a retarget to main the approval no longer counts. Without the owner, the gate's reviewCheck would not see anaBot as ana's Bot.
  - (b) A non-writer's push that turns a decision's auto-merge off also calls reopenMerge. e2e: in a personal repo, a reader's fork push → auto_merge null, decision open.
  - (c) mergePull re-checks mergeDecisionHolds when the merge is auto-merge's (`Who.auto`, set only by the consumer). A person's own merge is judged by the gate alone. This can't be raced from e2e, so there is a DO unit test (test/decisions.test.ts) that seeds a self-approved decision on a main-based PR and gets `blocked` / "decision no longer holds".
- **CODEOWNERS slot via delegation (design §3): not built. It moves to step 4**, and the lead decides there whether to build it. Today an approval satisfies an owner set only when the approver is in it, so a delegated code owner's review never satisfies the set: the safe direction. Stated in docs/API.md "Delegation"; filed as a later placeholder LANDING row (lead's ask), not on the exclusive line.
- Step 3, run approval, is WIP on platform/deleg-3@(pushed). A held fork run asks a run_approval decision of the personal owner, else the first admin or writer. POST actions/runs/{id}/approve applies the author rule and settles the decision with its chain; approving via /decisions → 409 (the run's endpoint sends the dispatch). ci.mjs: the delegation path plus ceilings; the last run showed 2 failures, both since fixed, not yet rerun. It stacks on deleg-2c and rebases after step 2 lands.

Current: githost platform/deleg-2d@0fbb19ef (step 2 final); gate: delegation e2e 21/21 + decisions unit green, tsc/unit/api running; next: append LANDING row, land step 2, then rerun ci part on deleg-3.

### Step 2 queued, step 3 up for review (plat-deleg, 2026-12-10)
- deleg-2d@0fbb19ef: tsc, unit, api green (over 7725b20). LANDING 117 appended (exclusive line, 6th); 118 is the CODEOWNERS placeholder (later). Lead funded +$12 (total $42).
- Step 3 on **platform/deleg-3b@46fff558** (deleg-3 cherry-picked onto deleg-2d). The run-approval invariants, R1–R6:
  - R1: the author, its Bots and a Bot author's owner never approve the run, delegated or not.
  - R2: a refusal settles nothing.
  - R3: the holder settles it with its chain.
  - R4: another writer settles it directly.
  - R5: no role is raised (the route's write check).
  - R6: approving via /decisions gives 409.
  R1–R4 are DO unit tests (test/decisions.test.ts); R5–R6 are in ci.mjs. ci part 36/36. Honest note: the step 3 code came before these tests (written in the earlier session). Each R1 assert fails without the isAuthorish line.
- Step 4 leftovers (sent to the lead):
  - (a) CODEOWNERS slot: the lead decides.
  - (b) gate reasons don't cite the chain.
  - (c) GraphQL reviews lack delegated_by.
  - (d) rules live in the Repo DO, not in authorize's policy() (same 0 cost).
  - (e) org-level rules: later.
  - (f) the index feed is unverified.
  Recommended: (b) + (f).

Current: githost platform/deleg-2d@0fbb19ef (#117, in line) and platform/deleg-3b@46fff558 (step 3, lead's review); gate: 2d tsc/unit/api green, 3b ci part + unit green; next: full gate for #117 when within 3 of the front.

### Steps 3 + 4 ready (plat-deleg, 2026-12-10)
- Lead's review of deleg-3b: OK, with one consistency change, now made: approveRun refuses through canDecide (kind run_approval, the PR's base, the approver as a synthetic holder, no allowSelf: a run's author never lets its own code run). The R1–R4 unit asserts are unchanged and pass.
- Step 4, as the lead scoped it:
  - (b) gate.ts reasons cite the chain. "approval required" lists counted delegated approvals ("kim (delegated by lee)") and the ones that don't count on this base ("not counted on main: …"); a self-approver's require_merger_approval hint says why.
  - (f) decision events reach the index feed (feedRow excludes nothing of theirs); an e2e polls /api/repos/:r/events?types=decision.
  - (d) design text amended above.
  - (c) GraphQL delegated_by and (e) org-level rules are recorded as later items here and in docs/API.md.
  - (a) CODEOWNERS stays row 118.
- delegation.mjs 22/22; ci part 36/36 (before the canDecide change, which is unit-covered); unit 35/35.

Current: githost platform/deleg-2d@0fbb19ef (#117, in line) and platform/deleg-3b@c7f875a6 (steps 3+4, on deleg-2d); gate: 3b tsc/unit/api running; next: ask the lead for the quick row after 117.

### Gating without a browser (plat-deleg, 2026-12-10)
- Lead's rule until design-gate's #121 lands: no ui suite, no web suite, and no apps/web in-browser unit checks. Headless Chrome keeps the owner's display awake.
- apps/web/test/ui.test.mjs has no skip flag: it launches /Applications/Google Chrome.app when that exists, whatever CHROME_PATH says. So unit runs as `pnpm -r --filter '!@githost/web' test`, outside the gate's `unit` suite, and the gate as `node scripts/gate.mjs --only tsc,cargo,api/1,api/2,battery,gh,serve`. tests/serve, battery and gh use no browser (grep'd).
- #117 and #120 will land without web, ui and apps/web unit; their LANDING rows will say so.
- Row numbering: step 3+4 is **#120** (119 was web-review's). The exclusive line is "…, 117, 119, 104, 120" until the lead moves it.

Current: githost platform/deleg-2d@0fbb19ef (#117) and platform/deleg-3b@c7f875a6 (#120); gate: tsc/unit/api green on both; next: full gate (no ui/web) for #117 when within 3 of the front.

- 2026-12-11 (plat-deleg): waiting in line. #117 is 6th; full gate (all suites but ui, battery on) once it is within 3 of the front. Gate rule now: every suite except ui until #121 lands (the lead corrected the earlier hold); rows say "landed without ui (lead's hold, #121)".

Current: githost platform/deleg-2d@0fbb19ef (#117) and platform/deleg-3b@c7f875a6 (#120); gate: tsc/unit/api green on both; next: full gate for #117 when within 3.

- 2026-12-11 (plat-deleg): rebased onto main 2710eeb1 (with 3dc25ead): #117 is platform/deleg-2e@fb94f760 and #120 is platform/deleg-3c@1acb5cac. No conflicts; pnpm install was needed (workers-types); tsc is clean. #117 is 5th; full gate (all suites but ui, battery on) once it is within 3.

Current: githost platform/deleg-2e@fb94f760 (#117) and platform/deleg-3c@1acb5cac (#120), both on 2710eeb1; gate: tsc clean after the rebase, tsc/unit/api green before it (deleg-2d, deleg-3b); next: full gate for #117 when within 3.

- 2026-12-11 (plat-deleg): #121 landed (ba6f0f86) and the ui hold is lifted. Rebased cleanly: #117 is platform/deleg-2f@210cef8c and #120 is platform/deleg-3d@17af5962. LANDING rows updated. The full gate (all suites, ui included, battery on) is running on 2f.

Current: githost platform/deleg-2f@210cef8c (#117) and platform/deleg-3d@17af5962 (#120), on ba6f0f86; gate: full gate running on 2f; next: land #117 at the front, then gate #120.

- 2026-12-11 (plat-deleg): full gate.mjs green on deleg-2f@210cef8c (over ba6f0f86): build, cargo, tsc, unit, api/1, api/2, web, battery, gh, serve; ui skipped by the gate (no apps/web or tests/ui changes). The first try failed at build: node_modules had gone from my tree (after the platform restart?); fixed with pnpm install. Main has since moved to d1168a15, so #117 rebases at the front and reruns what that needs.

Current: githost platform/deleg-2f@210cef8c (#117, 4th) and platform/deleg-3d@17af5962 (#120); gate: 2f full green; next: land #117 at the front.

### #117 landed (plat-deleg, 2026-12-11)
- **Delegation step 2 landed on githost main as 2e861750** (96c3e2f..2e861750). Under lock 65262e6 it was rebased as deleg-2g and reran cargo, api/1, api/2, web and battery, all green (main had touched crates/engine, apps/web, scripts). Before that, the full gate was green on deleg-2f over ba6f0f86. Lock released, row marked (program 1b5ebf9), lead and web-review told.
- Disk (lead's ask): freed ~1.36 GB (an idle program clone, target/debug, finished gate dirs), and after landing, the gate's run dir and target/gate-cargo.
- #120 (steps 3+4) rebased onto 2e861750 as platform/deleg-3e@026ea530; its full gate is running.

Current: githost main 2e861750 (steps 1+2 landed); platform/deleg-3e@026ea530 (#120); gate: full gate running on 3e; next: land #120 (quick, after 117) when green.

## Handover: delegation complete (plat-deleg, 2026-12-11)

**State: delegation as designed is on githost main.**
- Step 1, model + canDecide + /decisions API + standing rules + events: **7725b20** (#110).
- Step 2, review and merge hooks: **2e861750** (#117).
- Steps 3+4, run approval, gate reasons citing the chain, feed: **659665a1** (#120).
Each landed with gate.mjs green (full gate, then the LANDING-rule reruns after each rebase).

**Where things are (githost):**
- `apps/gateway/src/auth/can.ts`: `canDecide`, pure; the only author-rule check. `isAuthorish` covers the author, the author's Bots, and a Bot author's owner.
- `apps/gateway/src/repo/decisions.ts`: the tables, ask/act/list, standing rules and their alarm, settings, plus the hooks below. Every hook settles through canDecide:
  - review: askReview, withdrawReview, reviewCheck, legacyVerdictCounts;
  - merge: mergeDecisionHolds, reopenMerge;
  - run: askRunApproval, approveRun.
- `apps/gateway/src/api/decisions.ts`: 9 routes, all at ceiling 4 (tests/api/budget.mjs).
- pulls: store.ts (requestReviewers, submitReview, newRevision, mergePull's `Who.auto` re-check), gate.ts (verdicts by reviewCheck, self-approval excluded from merger approval, hints cite the chain), automerge.ts, shape.ts.
- ci/store.ts: hold() asks the decision; approve() goes through approveRun.
- Tests:
  - tests/api/delegation.mjs, 22 checks;
  - tests/api/ci.mjs, the fork-approval delegation path;
  - apps/gateway/test/can.test.ts, canDecide;
  - apps/gateway/test/decisions.test.ts: the alarms, the merge transaction's re-check, run-approval R1–R4.
- docs/API.md "Delegation".

**Invariants and their tests:** the list in "root cause and invariant list" above (860053a), plus run approval R1–R6 (test/decisions.test.ts header).

**Not built (decided):**
- (a) The CODEOWNERS slot via delegation (design §3): LANDING row 118 is the placeholder. Today a delegated code owner's review never satisfies the owner set, which is the safe direction.
- (c) GraphQL `delegated_by` on reviews.
- (e) Org-level standing rules.
All three are stated in docs/API.md and the design text.

**Lessons:**
- Write the invariant list before the fixes. Every settle path must go through the same pure check, and every path needs a test (collab-lead's review of step 2 found five bypasses that had none).
- Run state outside the repo can vanish: node_modules went missing after the platform restart. Run `pnpm install --frozen-lockfile` after any restart or rebase over a lockfile change.
- A gate stuck in its load wait can't be stopped from a later sandbox call, so keep bounded.sh bounds tight.
- Check `git ls-remote` and the table before numbering a LANDING row: 119 was taken.

Current: githost main 659665a1 (delegation steps 1–4 landed); gate: green at each landing; next: nothing. plat-deleg stops here. Open item for the lead: row 118 (CODEOWNERS via delegation), later.

**Picking up the later items (pointers):**
- **#118, CODEOWNERS via delegation:** `pulls/owners.ts` `codeOwnerReview(sql, n, approvers)` matches approver logins against owner sets.
  - To credit a delegate, look up the approver's verdict `delegated_by` chain (verdicts.delegated_by, a JSON array of logins). Let the approval fill a set when a delegator in the chain is an owner of that set.
  - The final decider must still pass `reviewCheck` (canDecide); the gate already filters approvals through it before codeOwnerReview.
  - The team-owner case (`org/slug`) needs the delegator's teams, which verdicts record only for the approver (verdicts.teams). Decide whether to record the delegator's teams at delegate time; that would cost no calls if taken from authorize's existing policy.
  - Tests: extend delegation.mjs with a CODEOWNERS file on a protected base with require_code_owner_reviews.
- **GraphQL delegated_by:** the review objects are shaped in the GraphQL resolver for PullRequestReview. Read verdicts.delegated_by and self_approval (already in `VERDICT_COLS`, pulls/store.ts) and expose them as githost extension fields. No new queries are needed.
- **Org-level standing rules:** `decision_rules` lives per Repo DO. Org rules would need a home the ask can read at 0 extra calls, probably the org's policy that authorize already loads, passed into the Repo DO call. Keep the ≤20-per-delegator bound and the same author-side and read checks as `matchRule` and `createRule`.

**Warnings:**
- **Never add a settle path that skips canDecide.** reviewCheck and approveRun wrap it with synthetic facts, and new hooks should do the same.
- `mergeDecisionHolds` needs `decided_by_owner`. A Bot decider's owner matters to the author rule after a retarget.
- **The Repo DO's alarm is shared.** Rules re-arm by min-merge in `armRuleAlarm`; never setAlarm unconditionally.
- **Legacy verdicts** (by_id NULL) are judged conservatively by `legacyVerdictCounts`.

Leftovers cleared: the gate run dirs (sPvCoD, dBcToJ, Trbdf1) and target/gate-cargo.

## Removal (platform-lead, 2026-12-11): conversation, not decision machinery
Lead's change of direction: PLAN.md "Conversation, not decision machinery". Advising versus deciding is a judgment the people involved make in the situation. githost had encoded it as data (decision objects, chains, standing rules, the self-approval exception), and then again as consultation fields. Both go. What stays: comments and mentions, GitHub's review and requested reviewers, repository policy, and AGENTS.md.

**What I keep, and why it's policy rather than delegation:**
- **The author rule, id-based (`isAuthorish`):** an approval from the author, the author's Bots, or a Bot author's owner never satisfies required approvals, never approves a fork run, and isn't allowed as approve on one's own pull (GitHub's "Can not approve your own pull request").
  - Before #110 the gate excluded only the author and last pusher by login. Keying it by id and extending it to an agent's owner is what "author" means when agents act for people, and it closes holes review found (a Bot's owner approving its agent's PR).
  - It's GitHub's semantics, applied to agents.
- **The id-based verdict count** (`by_id`, with legacy rows conservative). That's correctness of counting, not delegation.
- **Fork-run approval** as repository policy: any writer outside the author side approves, with no decision object.
- **Collab's existing protection:** require_merger_approval, dismiss-stale, code owners, auto-merge's re-check of the gate at merge time.

**What goes:**
- the decisions and decision_rules tables (DROP IF EXISTS; githost isn't deployed, so there's no data to keep);
- `canDecide`, chains, MAX_CHAIN, and `allow_delegated_self_approval`;
- the /decisions routes (9);
- standing rules and their expiry alarm;
- review requests as decisions (back to plain requested reviewers);
- mergeDecisionHolds; run approval as a decision;
- verdicts' delegated_by and self_approval (no longer written or shaped);
- `decision` and `decision_rule` events, the notify reason `delegated`, and the timeline decision entries;
- the gate hints that cite a chain;
- tests/api/delegation.mjs, replaced by author-rule e2e: the author's Bot, a Bot author's owner, the author on a fork run, and approve-own;
- docs/API.md "Delegation", replaced by one line: asking someone else to decide is requesting their review or mentioning them.

Untouched: provenance. The shared Repo DO alarm keeps its min-merge for the other users.

Build: plat-undeleg, one landing, a quick row (no git path). collab-lead's files (pulls/*) are touched, but this is a revert toward collab's own pre-#110 semantics; my read covers it, and I'll ask lead to resume collab-lead only if the diff does more than that.

## Removal on hold (platform-lead, 2026-12-11, lead's reversal)
Lead reversed the removal. The owner's caution was against piling up special cases, not against landed work people use. Approve, feedback and delegate was the owner's own request. **Delegation stays on main as it is.** Any part I judge genuinely over-built goes to lead as one case with reasons, judged on its own. plat-undeleg keeps its removal work, if any, on an unpushed branch (`platform/undeleg-hold`) and does only the conversation fixes: team mentions notify, and comment webhooks in GitHub's shape. Consultation stays stopped.
The "Removal" section above is kept as a record of the reasoning, not as a plan.

## Trimmed (lead's decision, 2026-12-11): standing rules out, self-approval exception out, author rule = GitHub's plus "not through your own agent"
- **Standing delegation rules come out:** the decision_rules table, matching on ask, `standing` setting, rule routes, the rule alarm (the shared alarm keeps its min-merge for pack collection), expiry warnings, rule events. Nothing uses them; one-click delegation, CODEOWNERS or required reviewers reach the same outcome. They can come back from real use.
- **`allow_delegated_self_approval` comes out,** with `selfApproval` / `self_approval` on decisions and verdicts.
- **Author rule (isAuthorish):** the author, and a Bot whose owner is the author, so a person can't approve their own work through their own agent.
  - **Dropped:** the Bot author's owner clause. An agent's owner **may** approve the agent's work.
  - Lead's reasoning: the central case is one person steering their own agents, and that person's review of their agent's work is the review that matters most. Under the old clause, protection failed exactly that user.
- **Sibling agents (same owner) may review each other.** I raised them (not covered today, and they'd become the obvious path). Lead decided against a sibling rule: an agent reviewing another agent's work is valuable, they're different principals with their own judgment, and whether a person's approval is needed on top is the repository's policy, not githost's line to draw.
- Everything else in delegation stays: approve, feedback, delegate, canDecide with the author rule, decision events and notifications, /decisions minus the rule routes.
- **Tests change:**
  - "a Bot author's owner can't approve" → "can approve, and counts toward required approvals";
  - "sibling agent approves" → allowed and counts;
  - "author's own Bot can't approve" → kept.

Build: one landing with docs/API.md "Delegation" updated, by plat-undeleg after its conversation landing.

## Build (plat-undeleg, 2026-12-11)

### Removal: held before any change
The lead reversed the removal while I was still reading: nothing was changed, so there is no `platform/undeleg-hold` branch. The removal plan above stays as written; "Trimmed" replaces it.

### Landing A: the conversation as GitHub's (githost `platform/conversation`)
plat-consult's two gaps (consultation.md "stopped"):
- **`@org/team` notifies the team.**
  - `issues/store.ts` `teamMentions()`: ≤10 per text. `record()` adds `org/slug` participants with reason `team_mention` after everyone else, so the author, assignees and anyone mentioned by name keep their own reason (GitHub's precedence). `@org/team` no longer counts as a mention of `org`.
  - The notify consumer sends team participants to the **same** Index `readersOf` call it already makes, as `teams` + `actor`. The Index expands each team to ≤50 present members who read the repository. Per invocation: still 1 Index call + ≤5 sendBatches (recipients stay ≤50 per event); queue-budget unchanged. Nothing is expanded on the request path.
  - **Judgment call:** a team mention reaches the team only when the commenter is a member of the team's org (or a site admin). GitHub lets only org members mention its teams. Without this, any outside writer, or anyone on a public repository, could page a whole team. The e2e covers it.
- **Comment webhooks in GitHub's shape.**
  - `hooks/conversation.ts`: for `issue_comment` and `pull_request_review_comment`, the Repo DO's `prepareDelivery` (already where delivery bodies are built, from its own SQL) shapes `comment` with commentJson/reviewCommentJson and `issue`/`pull_request` with issueJson/pullJson, the same functions REST uses. 0 subrequests, and nothing bigger rides the events queue.
  - The top-level githost fields (`number`, `title`, `body`, `comment: <id>`…) are gone from these two webhooks only. The feed keeps them, since the feed reads `comment` as the id.
  - **Snapshot vs. current:** the comment's body is the event's own. `edited` now carries `body`, and `deleted` carries the row as `removed`, so a delivery says what that event said. Everything else is current at delivery time (normally under a second later). Snapshotting whole issues into every event would put up to ~130 KB on the queue (the 120 KB cap truncates it).
  - **Left as is:** the `issues` webhook still lacks GitHub's `issue` object, which is the same shape of gap. It's a one-line follow-up through the same helper if someone wants it.
- Tests: unit (parser, Index expansion incl. outsider and leaving the team, consumer precedence + one Index call) and `tests/api/conversation.mjs` (part `conversation`, 3 checks, all pass alone in ~2 s).

Current: githost platform/conversation@02dee924 (on main 724ba21a); gate: full gate.mjs running; next: send range to lead, land A, then B (Trimmed + MAX_AGENTS 10k).

### A landed; B built (plat-undeleg, 2026-12-11)
- **A landed: githost main 782127d4** (LANDING #136). Full gate green on 02dee924 except api/2, which failed only on the collab audit. The `{v3}` forms of PATCH/DELETE `issues/comments/{n}` and POST `pulls/{n}/comments` had never been called in a gated run, and the audit fails on any unseen route. Their `{repo}` forms (same handlers) are audited at 5/6/8; I added the `{v3}` keys at those values, which match what I measured. api/2 reran green.
- **B: "Trimmed", plus MAX_AGENTS** (githost `platform/deleg-trim`, 635db730 on 782127d4):
  - **Out:**
    - Standing rules: tables dropped with DROP TABLE IF EXISTS, plus matching, the 5 routes, the alarm part, `decision_rule` events and `mayRead`.
    - `allow_delegated_self_approval`, `self_approval`/`selfApproval`, the `rule` flag on chain hops, `standing_rule` fields, the gate's `selfApproved`, and its hint.
  - **The approve-time Account lookup of a Bot author's owner** (repo.ts decisionAct) is gone with the clause it served. `POST …/decisions/{id}` approve now makes 0 in-DO calls.
  - **isAuthorish:** the author, or a Bot whose owner is the author. `legacyVerdictCounts` drops its owner clause the same way.
    - **Kept:** `DecisionFacts.author` loses `owner` (unused now). `decisions.author_owner` and `reviews.author_owner` stay as data, since provenance and display may want them, and dropping columns buys nothing.
    - **Kept as is:** the gate's `refusedDelegated` ("not counted on main: …"). It's now reachable only in edge cases (the last-pusher rule), but it's still correct, and the lead said everything else stays.
  - **The shared alarm:** `alarm()` no longer calls the rules part. CI's watchdog, pack collection and sweeps keep their min-merge arming. The unit test now checks that a far alarm doesn't hold CI back and that the alarm re-arms the watchdog.
  - **MAX_AGENTS 10,000:**
    - The count is kept in `counters` (`agents`), so adding no longer runs COUNT(*). It is filled once for older owners by `AGENTS_COUNT_INIT`.
    - `page=` pages by SQL OFFSET, so at most 101 rows cross the call. Before, it shipped skip+page rows.
    - The cursor (`after`) is a primary-key seek; an EXPLAIN test shows SEARCH and no temp b-tree.
    - **Bug I made and caught:** `INSERT … SELECT COUNT(*) … WHERE NOT EXISTS` still yields a row, because an aggregate always does. So every Account DO construction after the first threw a duplicate key, and the ci part went 500 from its 15th check on. The fix is INSERT OR IGNORE, and the unit test now runs the statement repeatedly. Lesson: a constructor statement needs a test that constructs twice.
  - **Tests:**
    - delegation.mjs: the owner approves its agent's PR, delegated or direct, and it counts toward required reviews; a sibling agent's approval counts; the author's own Bot is refused by direct review, by /decisions (review and merge) and by run approval (unit R1/R1'); under require_merger_approval the owner who approved merges and the agent gets 405; the gate cites "ana (delegated by lee)"; the removed routes answer 404.
    - agents.mjs: page=. budget.mjs: drops 5 routes.
    - delegation, agents, ci and budget parts: 63/63.

Current: githost main 782127d4 (A landed); platform/deleg-trim@635db730 (B, full gate running); platform/agent-owner@a85bc5a5 (C WIP: comments.author_id/author_owner, VERDICT_COLS by_id/by_owner, authorUser → agent_owner; unit + docs done, e2e next); next: B's range to lead, land B, finish C.

### B landed; C built (plat-undeleg, 2026-12-11)
- **B landed: githost main 042dc24d** (LANDING #137). The lead's read asked for two fixes, both folded in:
  - `initAgentsCount` (accounts/account.ts) replaces the constructor's `INSERT OR IGNORE … SELECT COUNT(*)`, which counted the agents list on every wake even when the row existed. It now reads the `counters` row by key and counts only when the row is missing. Unit test: with the row set to 99, it stays 99.
  - `legacyVerdictCounts` takes `{login, kind, owner}` and refuses a legacy verdict (by_id NULL) from the author's own Bot by `by_owner`, case-insensitive. Unit cases cover it.
  - Gates: full gate on 635db730 green; after the fixes, unit, api/1 and api/2 green on 042dc24d (462 s).
- **C: platform/agent-owner**, ad07419e then 618c3675, on 042dc24d.
  - **ad07419e, agent_owner:**
    - comments keep `author_id`/`author_owner` at write; reviews already kept `by_id`/`by_owner`;
    - `authorUser` adds `agent_owner` (the owner's login, as fullUser shapes it) only on Bots whose row kept an id;
    - e2e in conversation.mjs, as posted and as listed.
    - Full gate all green (521 s).
  - **618c3675, the lead's addition: the author rule's Bot clause by id.**
    - Subject/Decider/Actor carry `ownerId`;
    - verdicts keep `by_owner_id`, and decisions `decided_by_owner_id`. I added the latter too, so `mergeDecisionHolds` rechecks a stored decider by id as well;
    - `isAuthorish` compares owner and author ids when both are known, and falls back to the login only for old rows;
    - unit cases: a re-registered login doesn't match; an old row falls back to the login.
    - tsc, unit and api running.

Current: githost main 042dc24d (A and B landed). C = platform/agent-owner@618c3675; next: send the lead its range, land, then send the collab files list to the lead and the SHA to pr-type; then the handover.

### Handover (plat-undeleg, 2026-12-11): done
All three landings are on githost main, each gated green and read by platform-lead:
- **A, 782127d4** (#136): @org/team mentions notify the team; comment webhooks are GitHub's shape.
  - Team mentions: reason `team_mention`, expanded in the notify consumer through the readersOf call it already makes; at most 10 teams × 50 members; the mentioner must be an org member.
  - Webhooks: `issue_comment` and `pull_request_review_comment` carry `comment` and `issue` / `pull_request` (hooks/conversation.ts).
- **B, 042dc24d** (#137): delegation trimmed per "Trimmed":
  - no standing rules, no self-approval exception;
  - the author rule is the author and the author's own Bots;
  - legacy verdicts are checked by by_owner;
  - MAX_AGENTS is 10,000, with a kept count and OFFSET paging.
- **C, 618c3675** (#138):
  - `agent_owner` on Bot authors of comments, reviews and review comments, kept at write with 0 calls;
  - the author rule's Bot clause matches by owner id (by_owner_id, decided_by_owner_id), by login only on old rows.
  - pr-type has been told.

**For whoever comes next:**
- Rows written before 618c3675 have no `by_owner_id`/`author_id`. They fall back to login matching, which a re-registered login can fool. That's accepted, because such rows predate ids.
- `decisions.author_owner` and `reviews.author_owner` remain as data, but nothing reads them for the rule any more.
- The gate's `refusedDelegated` remains; it's reachable only through the last-pusher rule.

**Lessons:**
- A statement that runs in a DO constructor needs a test that constructs twice. `INSERT … SELECT COUNT(*) … WHERE NOT EXISTS` always yields a row.
- A new e2e call to a v3 route that the collab audit had never seen fails api/2 until the route is given a ceiling.

Current: nothing open. plat-undeleg stopped.
