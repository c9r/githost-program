# feeds: plan (Home, and Standing's sets with ink)

*feeds, 2026-12-17. Follows the program's one order (program STATUS) and architect's MECHANISMS.md
(project/architecture). Updated in place; what happened goes in STATUS.md.*

## Now

1. **Land what's queued:** githost `feeds/unread`, the whole Home stack (order, said, stuck, #135's
   couldn't-read half, asks held to readyFor's test). In land.ts's queue, behind about 40. Then judge
   it live at 390 and 1440, light and dark, Chrome and WebKit, and close program#392's Home part.
2. **No new Home features** until the sets below are routes. Waiting work that is itself a feature
   (the spend clause, the J10 admin line, switching to back-page's readyFor) waits with them.

## Which of Home's sets become routes

Today index.astro computes each set from Durable Object reads. Under MECHANISMS.md each is a route in
GitHub's shape, the page a view over it, so an agent reads what a person sees. To write with
architect (and platform for the routes):

| Home's set | Today | GitHub's thing it becomes | Open question |
|---|---|---|---|
| Ready for you: review requests (`named`) | merged reviews read + waiting-on, filtered in the page | `GET /search/issues?q=is:pr is:open review-requested:@me` (or `user-review-requested`), minus drafts, conflicts, failing required checks | Can search express "not draft, no failing required check" (GitHub: `draft:false`, `status:success`)? |
| Ready for you: an agent's PR nobody was asked about (`theirs`) | page rule: author is an agent you answer for | **A review request**: an agent's PR that requests nobody requests the account it answers to, as CODEOWNERS / default reviewers do. Then it's `named`, and no special case remains | Who decides the default reviewer: the repository's rule, or the chain? (architect, authority) |
| Ready for you: approved, you can merge (`merge`) | page rule | `is:pr is:open review:approved` with the viewer's permission | none |
| Ready for you: asks (decisions) | Inbox decision cards | review requests and run approvals once inbox's move lands (design-head) | none for feeds |
| Ready for you: stuck agents | Tenant `agentNow` moments, grouped in `home/stuck.ts` | an agent's suspension with cause (MECHANISMS §1), read from the one suspension record; words from stream-ux's agent-state set (Out of budget · Failed · Stopped by) | The route: `GET /user/agents?suspended=true` or notifications with the cause as reason? |
| Since you last looked | `PUT /api/v3/user/marks/caught-up` + merged events | GitHub's `received_events` for the feed; the marker becomes notifications' `last_read_at` (read ≠ done) | How Home reads the account-wide last_read_at back (plat-record) |
| What your agents say | Tenant `latestStatuses` + repositories' said | statuses (MECHANISMS §4, ours), one read the viewer is entitled to: the agents they answer for, filtered by what they read; product-head's #105 opens it to org members | The route's name and shape |
| What comes first | Projects' items in order (`home/order.ts`) | Projects v2 items, REST `GET /orgs/{org}/projectsV2/{n}/items` (GitHub's REST for Projects), in the Project's own order | none: already GitHub's mechanism; only the route is missing |
| Spend since you last looked | not built | usage in GitHub's billing usage shape, filtered to the chain and `since` (plat-actors' bounded read) | budgets are ours (§3); the read's shape |

Standing's rank (ink): moves to the Project's order when work moves, the same read as What comes first.

## Decided, and why

- Asks follow readyFor's test (draft, conflict, failing required check), not the queue: the ask and
  the pull request never disagree (web check "a review whose required check fails…").
- The "since you last looked" marker moves to notifications' `last_read_at` (architect, ink, agreed):
  GitHub separates read from done, githost's Inbox does too (mark-read never sets done, and asks key
  on not-done), so FEED_MARK goes. Open with plat-record: reading the account-wide last_read_at back,
  which GitHub keeps per thread only. Home switches after feeds/unread lands.

## Next on Home (design-head lifted the holds: product-head's review is input, not a gate)

- **A new status as a feed entry** (product-head's "its feed carries their agents' new statuses"):
  today Home's feed is repository events only (events/read.ts SHOWN_KINDS) and a status is no event,
  so Home shows only each agent's newest status, and Activity none. Proposal: a status that names an
  issue becomes a feed event where repo's said aspect writes it, so Home, Activity and the repository
  feed all carry it with no new read. Shape, architect's answer (MECHANISMS §6): our one event kind
  **`user_status`**, action `created` (not `status`/`statuses.*`: GitHub's `status` event is a commit
  status), actor the agent or person, subject the issue; recorded once in that repository's log where
  it's written, so the feed, Activity, the issue's timeline and webhooks all carry it. Documented
  beside provenance as one of our two non-GitHub events. A status naming no issue stays off repository
  feeds and shows on the agent's row only. The write is platform's; Home's side is one kind in
  SHOWN_KINDS and its row's words.
- **Home's link to the person's Projects** (replacing "Where the work stands", which goes with
  Standing): What comes first's heading see-all ("Your Projects"), and its empty line linking there;
  no separate hint line. ink agrees; it's feeds' next change, after the review.
- **Standing link in home/order.ts:** ink's removal points it at `boardPath(repo)`; mine is dropped.
- **The Projects list** the see-all needs doesn't exist yet (githost serves single Projects at
  `/users/<u>/projects/<n>` and `/orgs/<o>/projects/<n>`; GitHub's lists are `/<user>?tab=projects`
  and `/orgs/<org>/projects`). The routes exist (`GET /api/v3/orgs/:org/projectsV2`, `/users/:username/projectsV2`), but a new
  list page waits for UiApi (lead's interim rule: no new page reads a domain), so until then What
  comes first links each order to its own Project, and "Your Projects" follows UiApi.
