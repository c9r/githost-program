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
- **Later, not now:** org-level standing delegation.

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
