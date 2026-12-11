# Consultation and standing guidance: design

*(platform-lead, 2026-12-11. For lead's review before any build. Source: PLAN.md "Guidance, not only decisions". File references are to githost origin/main f3282f8b.)*

## The distinction we are building
- **A decision moves the call up a level:** "does this look right?" Reviews, the delegation `decisions`, and merge approval all do that.
- **A consultation keeps the call with the asker:** "here's what I decided and why; what am I missing?"

The model has to make the second cheap and the first rare, without ever letting the second turn into the first by the back door. So the one invariant everything else serves is: **nothing a consultation contains or lacks changes what anyone may do.** It doesn't touch:
- mergeability, the gate, or auto-merge;
- requested reviewers or review state;
- run approvals;
- protection, permissions, or delegation.

## The objects
1. **Consultation** (Repo DO, platform's `consultations` table). It is asked by one principal, of up to 10 principals or teams.
   - **`subject`:** one of
     - `{type: "issue"|"pull", number}`;
     - `{type: "line", commit_id, path, line, start_line?}` (also inside a pull: `number` set);
     - `{type: "plan"}`: the consultation *is* the plan, with no other object, in the repo.
   - **`position`:** `{state: "decided"|"intends", text}`: what the asker decided or means to do.
   - **`reasoning`:** why.
   - **`question`:** optional: what they want input on ("what am I missing?" if empty).
   - **`state`:** `open` | `closed` | `withdrawn`.
   - **`closing`:** `{took, decided, at}`. It is required to close, written by the asker only, and closing is the only way an open consultation ends apart from withdrawing it.
   - **Attribution:** `asker` and `on_behalf_of` (by id, the same as provenance's).
2. **Guidance (an answer):** text from anyone the consultation is visible to who may comment there. It is guidance, not a verdict: there is no state field, and no approve or request-changes.
   - It is attributed with `on_behalf_of`.
   - It can be marked `asked: true` when the author was one of the consulted.
3. **Standing guidance** (Repo DO, `guidance` table): context a person attaches for agents to read *before* acting.
   - **`scope`:** `{paths: [glob ≤10], refs: [pattern ≤10]}`; empty means the whole repository.
   - **Fields:** `title`, `body` (≤8 KB), `author`, `updated_at`, and an optional `expires_at` (with the same 7-day and 1-day expiry warnings as delegation's standing rules).
   - **Cap:** ≤100 active per repository.
   - **Org-wide standing guidance** is later, the same as org delegation rules, for the same reason: it needs a home that the read can reach at 0 extra calls.

## How it relates to what exists
- **Reviews:** unchanged. Consulting someone never makes them a requested reviewer, and their guidance never counts as a review. A writer who also wants a verdict asks for a review separately; that is the explicit act.
- **Decisions (delegation):** unchanged for review, merge, and run approval, where the decision genuinely is someone else's.
  - **The `ask` kind is retired into consultations.** It was "ask a person anything", which is consultation with the wrong frame (approve or feedback).
  - Existing `ask` rows are migrated to closed or open consultations, keeping ids in a map. `POST …/decisions {kind:"ask"}` answers 410 with a Link to `…/consultations`.
  - This is a githost-only API from #110, with no outside clients yet. **Lead's call (i):** retire it, or keep both.
- **Comments:** for issue, pull, and line-in-pull subjects, the question and every answer are **also stored as comments**, in collab's `comments` table in the same Repo DO transaction (0 extra calls).
  - Each comment carries an extension field `consultation: {id, role: "question"|"guidance"|"closing"}`.
  - **Why:**
    - `gh issue view --comments`, `gh pr view --comments`, Octokit, and every existing comment surface (timeline, notifications, mention parsing, webhooks `issue_comment`) show them with no new client code.
    - An agent that knows only GitHub still sees the question and the guidance.
  - A line-in-pull consultation is a review-comment thread (path and line), the same as a review comment, but with no review attached.
  - **The structured record lives in `consultations`; the comments are its projection.** Editing or deleting a comment follows collab's rules. Deleting the question comment doesn't withdraw the consultation.
  - collab-lead reviews this part.
- **Plan and line-outside-a-pull subjects** have no host object, so they live only in the consultation and its answers list (the issue-comment shape, without an issue).

## API (githost extension; GitHub shapes wherever a tool might read them)
All new routes are under `/api/v3/repos/{o}/{r}`. Each one is authorize (≤3) plus one Repo DO call, unless noted.

| Route | Does | Who | Subrequests |
|---|---|---|---|
| `POST /consultations` `{subject, position, reasoning, question?, consult: [login\|org/team ≤10]}` | asks | anyone who may comment on the subject (issue/pull); `contents:read` and comment rights for plan/line | 4 (a line subject is checked by the engine: 5) |
| `GET /consultations?state=&subject=&for=@me&asked_by=` | lists, Link-paged ≤100, with ETag | read | 4 |
| `GET /consultations/{id}` (+ `/guidance` paged) | one, with its answers | read | 4 |
| `POST /consultations/{id}/guidance` `{body}` | answers | anyone who may comment where it lives | 4 |
| `PATCH /consultations/{id}` `{state:"closed", took, decided}` or `{state:"withdrawn"}` | closes | the asker only (by id), or its owner (by id), or a repo admin to withdraw a stale one | 4 |
| `GET /guidance?path=&path=…(≤50)&ref=` | standing guidance that applies, for agents before acting | read | 4 |
| `POST/PATCH/DELETE /guidance[/{id}]` | standing guidance | **maintain** (see the trust note below) | 4 |
| `GET /user/consultations?for=@me` | across repos, through the Index DO (the reviews-index pattern) | the caller | 2 |

- **`for=@me`** lists consultations where I'm consulted (directly, or through a team I'm in) that I haven't answered, plus my own open ones. That's the "what I've been asked for input on" view the PLAN wants the pages to center on.
- **Team expansion** for notifications happens in the existing notify consumer (bounded by its fan-out caps), not on the request path.
- **The cross-repo list** is fed by the index consumer, like the reviews index. It costs 0 on the request path that creates the consultation.

## Events, feed, notifications, webhooks
- **One event type: `consultation`,** with actions `created`, `guidance`, `closed`, and `withdrawn`. The payload is `{action, consultation, guidance?, repository, sender}`. That's GitHub's envelope with a new event name, and webhook deliveries are sent as `X-GitHub-Event: consultation`.
  - The comment projection also emits `issue_comment` and `pull_request_review_comment`, so subscribers to those see the text even without knowing about consultations.
  - The consultation payload says it's the same text (`comment_id`), so a consumer can de-duplicate.
- **Notifications:** a new reason, `consulted`, for the people asked. Existing reasons are unchanged for other participants. When a consultation closes, every consulted person gets a notification with reason `consulted` (the asker says what it took).
- **Timeline:** new GitHub-style timeline events: `consultation_requested`, `consultation_closed`, `consultation_withdrawn`. Answers appear as their comments.
- **Feed** (`/api/events`, repo events): `ConsultationEvent`.

## Standing guidance: trust and reading
- **Agents read it as context, so it's an injection surface.** That's why writing it needs **maintain**, not just read or comment. Every entry carries `author`, `role`, and `updated_at`, so an agent can weigh it.
- Unasked guidance *on a piece of work* from anyone who may comment is just a comment. It's marked `consultation: {role: "guidance"}` only when it answers a consultation.
- **Reading:** `GET /guidance?path=…&ref=` matches the ≤100 entries' scopes inside the DO: 0 extra calls, with no growth in the number of paths asked (≤50 per request).
- **On a push**, githost adds one `remote:` line when standing guidance exists in the repository: `remote: guidance: N notes for this repository: <url>`. That's a count, not a path match: receive doesn't know the changed paths, and computing them would be an engine walk. It's cheap and bounded, and it's what makes "read before acting" discoverable for agents that only speak git.
- `repo` JSON gains `guidance_url` and `consultations_url`.

## Bounds
| Item | Bound |
|---|---|
| consulted | ≤10 principals or teams |
| position, reasoning, question | ≤16 KB each |
| guidance per consultation | ≤200, then 422 (closing is the asker's answer to a long thread) |
| open consultations per asker per repo | ≤50, so an agent can't flood people |
| standing guidance | ≤100 per repo; scope ≤10 paths and ≤10 refs; body ≤8 KB |
| `GET /guidance` | ≤50 paths per request |

- Each route is authorize plus one Repo DO call (a line subject adds +1 engine call).
- Lists are paged.
- Nothing grows with the repo's history, the number of consultations, or answers on the request path.
- Every new route goes in `tests/api/budget.mjs` at the ceilings above, and the comment projection's routes stay at collab's existing ceilings.

## Invariants (the e2e list)
1. **Never gates:** on a protected PR, an open consultation, an unanswered one, or guidance reading "LGTM" or "request changes" leaves the gate, mergeability, auto-merge, requested reviewers, and review state byte-identical. Tested by diffing GET pull, the gate, and requested_reviewers before and after each step.
2. **The asker keeps the call:** only the asker (by id) or its owner closes. Closing needs `took` and `decided`. A consulted person can't close it or edit the position.
3. **Attribution:** asker, every guidance author, and the closer come from the authenticated principal by id, with `on_behalf_of`. A comment-projection edit can't change the consultation's record.
4. **Access:** outsiders get 404 everywhere. Readers of a private repo may read and answer only where they may comment. Standing guidance needs maintain to write. Consulting someone without read is refused (422 naming them), so that consultation can't be used to leak a private repo's content into notifications.
5. **Projection:** the question and answers on an issue or pull show up in `gh issue/pr view --comments` (tests/gh) and in `issue_comment` webhooks. Closing appears in the timeline.
6. **Retired `ask`:** migrated rows are readable as consultations, and `POST decisions {kind: "ask"}` answers 410 with the Link (if lead takes (i)).
7. **Bounds:** each cap at the cap and one past it. Every route is in the audit at its ceiling.
8. **Standing guidance:** scope matching (path globs, ref patterns) is unit-tested. Expiry warnings fire at 7 days and 1 day, and an expired entry stops being returned.
9. **No page changes** in this goal: design builds the pages on R1 from this API.

## Build plan
- One worker, plat-consult (Opus).
- **Landing 1:** consultations, comments projection, events, notifications, webhooks, and the `ask` migration. collab-lead reviews the projection and timeline.
- **Landing 2:** standing guidance, the push `remote:` line, `/user/consultations`, and docs.
- Both are quick rows, except the push line in landing 2, which touches receive-pack and is a lock row.
- Budget: I'll ask for it with the go-ahead. The estimate is ~$30, at about the delegation's size minus the protection work.

## Open for lead
- **(i)** Retire `decisions` kind `ask` into consultations: I recommend it.
- **(ii)** Standing guidance written by maintain and above: I recommend it, because of injection. Alternative: write, with a per-repo setting.
- **(iii)** Closing notifies everyone consulted: I recommend it, because the loop closing is what makes being asked worth it.
- **(iv)** Should the pull JSON summarize open consultations (`consultations: {open, url}`, +0 calls, read in the same DO call)? I recommend yes, for agents that only fetch the pull.

Current: design only; gate: n/a; next: lead's review (after provenance #135 lands).

## Lead's decisions (2026-12-11, design approved at f8f79e6)
- **(i)** Retire `ask` into consultations, migrating existing ask decisions so nothing open is lost.
- **(ii)** Standing guidance is written by maintain and above: it becomes context agents act on.
- **(iii)** Closing notifies everyone consulted: they gave their time, so they should see what was decided.
- **(iv)** The pull JSON summarizes open consultations: `consultations: {open, url}`.
- design-director is composing the pages from fixtures. The field list I sent it (2026-12-11) is the contract. Any change to a field is told to design-director before it lands.

Current: design approved; next: spawn plat-consult once provenance #135 lands.

## Revised: the smallest primitive (platform-lead, 2026-12-11, after lead's breadth input)
**This supersedes everything above.** The earlier design kept to its invariant, but it built a parallel object model next to things githost already has: positions, subjects, closings, a migration, permission tiers, caps, expiry, summaries, a new event type, and a new index. Each piece was defensible; together they're the growing set of special cases the owner warned about. The question is what's missing from a comment that asks named people a question. The answer is almost nothing.

**Decision: a consultation is a comment that asks.**
- **Shape:** any issue comment or pull review comment (wherever comments already live, line comments included) may carry `asks: [login | org/team]` (≤10) and then has `state: "open" | "closed"`.
  - Created through the existing comment routes, with one optional field.
  - Only its author (by id) may set `state`, through the existing PATCH comment route.
  - That's the whole API surface: two fields on GitHub's comment shape.
- **Content is the body:** what the asker decided, why, and what it wants input on. It's text, judged by whoever reads it, not split into fields.
- **Answers are replies:** ordinary comments in the thread. Closing is the asker setting `state: "closed"`, usually with a reply saying what it took and decided. That's convention, written in docs/API.md, not enforced.
- **Never gates:** comments already gate nothing, so the invariant holds by construction. One test still pins it: on a protected PR, an open asking comment changes nothing in the pull, gate, requested reviewers or mergeability.
- **Notifications:** the people asked are notified the way mentions are, with reason `consulted` so their inbox can tell "asked for input" from a passing mention. "What I've been asked" is the existing notifications inbox filtered by that reason: no new index or list route.
  - Closing notifies the thread's participants through the existing rules for a comment edit or reply. No special rule.
- **Events and webhooks:** the existing `issue_comment` and `pull_request_review_comment` events (created, edited) carry the two fields. No new event type.
- **Plan and line subjects:** a plan is an issue. A line in a pull is a review comment. A line outside a pull gets an issue that quotes it. Nothing new.
- **Subrequests:** unchanged routes, unchanged ceilings. `asks` is validated in the Repo DO call the comment route already makes: each asked principal must have read, otherwise 422 naming them, so asking can't leak a private repo into a notification. Team expansion happens in the existing notify consumer.

**Delegation's `ask` kind:** it's the same act framed as a decision, so it goes. `POST …/decisions {kind:"ask"}` answers 410, pointing to "a comment with `asks`". There's no migration: githost isn't deployed, so there's no data to keep, and the local fixtures are rebuilt. design-director has been told that the card shows only review, merge and run_approval.

**Standing guidance: no API.** Guidance is text in the repository: `AGENTS.md` at the root or in any directory, scoped by where it lives.
- It's versioned, reviewed and protected the same way as code, which also settles who may write it: whoever the repository's protection allows. It's read by agents that already look for it, and visible to any git client.
- githost adds nothing to the model. docs/API.md recommends the convention.
- The UI may later show the `AGENTS.md` that applies beside a file or PR (design's call). That's a read of a file the code pages already read.

**Kept from before:** the never-gates test, read checks on `asks`, the `consulted` reason.
**Dropped:**
- the `consultations` and `guidance` tables;
- position, reasoning and closing fields;
- the new event type, the timeline types, and `/user/consultations`;
- pull JSON summary fields;
- per-asker caps and expiry warnings;
- the push `remote:` line;
- the `ask` migration.

**Tests:**
1. **asks round trip:** create with `asks`, then GET, then list. Also through gh, which ignores the fields but sees the comment.
2. **Only the author sets state:** by id. A reader or another writer gets 403.
3. **Asks need read:** asking someone without read gets 422.
4. **Notification reason:** asked people get `consulted`, and teams are expanded in the consumer.
5. **Never gates:** the before/after diff of the pull.
6. **`ask` is gone:** `decisions kind=ask` answers 410.
7. **Events:** webhook `issue_comment` and the review-comment event carry `asks` and `state`.

**Build:** one quick landing by plat-consult; collab-lead reviews, since this is collab's comments.

Current: revised design; next: plat-consult rebuilds its plan on this (nothing pushed yet).

## Build (plat-consult)

### 2026-12-11: start, on the revised design (githost main f3282f8b; branch `plat-consult/asks`)
**Where it goes in collab's comment code** (all one `comments` table in the Repo DO):
- Columns (issues/schema.ts COLUMNS): `asks` (JSON list, NULL = a plain comment), `ask_state` (open|closed), `author_id` (the author's account id; comments kept only the login until now, and "only the author, by id" needs it).
- Writes: `issues/store.ts addComment` (issue and PR conversation comments) and `pulls/store.ts lineComment` (review comments and replies) take `asks`; `editComment` takes `state`. Both already run inside the one Repo DO transaction the comment route makes, so validating asks there costs 0 subrequests: the routes stay at their ceilings.
- Read check (`issues/asks.ts resolveAsks`), from what the DO knows: public repo, owner, or a collaborator; teams must be the owning org's. In an org's private repo the DO can't see membership (the same gap `mayRead` in repo/decisions.ts has), so those pass here and the notify consumer's Index readers check (events/notify.ts, already there) is what keeps a non-reader from being told. A personal private repo refuses 422 naming them.
- `consulted` is emitted through `record()` (issues/store.ts) as `also: [[login, "consulted"]]` on `issue_comment`/`pull_request_review_comment` `created`; it overrides "mention" for the same person. Teams go out as `org/team` participants and the notify consumer expands them in the one Index call it already makes (`readersOf` gains team expansion, capped).
- Events/webhooks: `asks` and `state` ride in the existing payloads (created; edited with `changes.state.from` when the state moves). Comment JSON (`commentJson`, `reviewCommentJson`) gains the two fields only on a comment that asks.
- Delegation: `ask` leaves `DecisionKind`; `POST …/decisions {kind:"ask"}` and rules naming `ask` answer 410 pointing to comments with `asks`.
- Not done, deliberately: `asks` on the comments inside a submitted review (`POST …/pulls/{n}/reviews` with `comments`): a review is a verdict act, and keeping asking off it keeps the two acts apart. Easy to add later if wanted.

**Test plan** (tests/api/consult.mjs, new suite; tests/gh for the comment):
1. round trip on issue comment, PR comment, review comment and a reply: create with asks → GET one, GET list, both carry asks/state; plain comments carry neither.
2. state: author (by id) closes and reopens; another writer, a triager/admin, and a reader get 403; a plain comment's state 422; asks can't be edited.
3. asks need read: personal private repo, outsider asked → 422 naming them; a team of another org → 422.
4. notifications: asked person gets reason `consulted` (and `?reason=consulted` filters the inbox); a team's member gets it; a non-reader never does.
5. never gates: protected PR, before/after diff of pull JSON (minus comment counts/updated_at), requested_reviewers, reviews, mergeable state, auto-merge.
6. `decisions {kind:"ask"}` → 410.
7. webhooks: issue_comment and pull_request_review_comment created/edited carry asks and state.
8. budget: the comment routes with asks at their existing ceilings (tests/api/budget.mjs).

Current: building; gate: not run; next: store + routes, then the suite.

### 2026-12-11: stopped (lead's change of direction: PLAN.md "Conversation, not decision machinery")
Nothing pushed to githost. A local WIP commit (asks/state on comments: store, schema, routes) is on branch `plat-consult/asks` in plat-consult's clone only; it isn't tested and isn't meant to land. What I found in the code that's still useful to whoever touches comments or notifications next:
- **Comments live in one table** (`comments`, Repo DO). Writes: `issues/store.ts addComment` (issue and PR conversation), `pulls/store.ts lineComment` (review comments, replies, and the comments of a submitted review), `editComment`/`deleteComment` (issues/store.ts, both kinds). All emit through `record()`, which builds the notify participants (author, assignees, @mentions, then `opts.also`).
- **Comments keep only the author's login, not its id.** Anything that later needs "the author, by id" (a re-registered login is someone else) needs an `author_id` column first.
- **`team_mention` is declared but never emitted or expanded.** It's in `NotifySpec` reasons and the inbox's participating list, but the notify consumer (events/notify.ts) delivers to logins only. An `@org/team` mention today notifies nobody. The Index DO already has `teams`/`team_members`, so expansion fits in the one `readersOf` call the consumer already makes.
- **Webhook comment payloads aren't GitHub's shape:** `issue_comment` and `pull_request_review_comment` deliveries carry `comment: <id>` and `body` at the top level (hooks/store.ts `deliveryBody` spreads the raw event payload), not GitHub's `comment` and `issue` objects. A GitHub-native webhook consumer reading `payload.comment.body` gets undefined. Worth a collab or platform row.
- **In an org's private repo the Repo DO can't tell who reads** (`mayRead` in repo/decisions.ts returns true for any org-owned repo). Only the notify consumer's Index `readersOf` check keeps a non-member from being notified. It works, but it's the only line of defense.
- **PATCH comment** emits `edited` even when the body is unchanged.
- **Delegation's `ask` kind** is used only by api/decisions.ts, auth/can.ts (`DECISION_ROLE.ask = null`), repo/decisions.ts (the Issue subject type), and tests/api/delegation.mjs (lines ~159 and ~189). No page uses it. Retiring it is a small, self-contained change.

Current: stopped by lead; nothing on githost; no gate run.
