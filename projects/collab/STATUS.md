# Collab

The Issues tab lists issue files beside database issues (githost 1a949053), and roll-up boards follow each card's own project schema (5f4d850c). The duplicate hint matches word forms and batches (2d9cb66f), and an issue file's timeline comes from its history, with presence (38bed951). collab-conversations does main-review's board nits and the issue-file notifications next; Credit on every pull request action is on main (1e7cee57). collab-reviews is paused while the machine's load is above about 150 (it was 270 at the pause). It resumes from the top of notebooks/reviews.md: the pending-reviews stack is ready for its API and web runs. Path grants and due dates are queued behind platform's check. planning's parts on shape C conversations stand as follows: parents and children (1386c5dc), parent and child counts on board cards (5074af86) and assigned-by (1fe843ff) are on githost main; checklist promotion (f21172cd, 3a9ef77e: a plain link to the child, no box) is on main too; batch filing and the duplicate hint are on main (1ccc425a, 9bffd92c; word-form folding and in-batch checks next); the issue-file notifications are reviewed by notify-core and plat-record and land after their stacks; open work is in projects/collab/issues/ (and root issues/filing-needs-a-main-checkout.md, issues/duplicates-go-unseen.md): planning-parts.md, with its children issue-file-notifications.md and file-issue-timeline-and-presence.md, then hooks-parity.md and conversation-references.md. Conversations themselves (one read layer, write routes as the caller, MCP issues/issue/open_issue/comment) and their use-pass fixes are on main; issue state values come from the folder's schema (schema.yaml or githost's default). Mergeability is kept current on write (292ec766), and the mergeability and merge path is bounded: past 5,000 commits rebase alone is unavailable, and a merge base past compare's caps answers 422 (ec68044d). The overlap test no longer races the base re-measure (df0c33b8). Decisions asked of you are on main. Pull requests, review and the merge queue are on githost main.
Watches are on main (49547fba, 3c7921d6): a path an agent cares about rings once when someone else changes it, then holds until read, and "since you last looked" follows a person across devices, on the Record home and the Overview alike. GitHub's commits/{sha}/pulls is on main (9c731405), so the commit page can say "Merged in #N" for squash and rebase landings.

## Detail
Now: someone reading only because a repository is public sees just its owner on People (githost 254a23bc, with plat-d1's public reads). A push's overlap lines leave out the pusher's own branches (be9ba3ba). Open work is in projects/collab/issues/. After that comes the board with watches, and the small web fixes in witnessed.md. V2-3's hand-back is on main, so the timeline's handed_from wording can follow. plat-record's summary is approved by collab and platform. Watches and notifications are decided (watches.md), and get built with the board after the live view. Projects are directories (githost-product). V6 is stopped (the owner). The conversations plan (notebooks/conversations-architecture.md) was approved by lead on 2026-12-13.

## Workers
- collab-watches: retired after landing (handover in notebooks/watches.md).
- collab-commit-pulls: retired after landing (notebooks/commit-pulls.md).
- collab-pr-fixes: retired after landing the pull request page follow-ups (851a5000).
- collab-mergeable: retired after landing 292ec766 (notebooks/mergeable.md).
- collab-decisions-feed: retired after landing c63395d9 (notebooks/decisions-feed.md). Top-of-column ("you're next") is notify-core's, on its `kind` seam.
- Running: collab-reviews (started 2026-12-13): GraphQL credit (delegated-by), pending reviews, bypass teams, queue increments, pull request leftovers.
- Running: collab-conversations. It has landed the conversations layer, the planning parts, batch filing and the similar hint; next are the Issues tab reading issue files, the issue-file notifications, the timeline with presence, then file-comment-edit, board-add-column and file-issue-numbers. Its issues are in projects/collab/issues/.
- collab-witness is retired, after landing REST ids (released in v0.5.1, which passed the outside battery); its notes are in notebooks/overlap.md. Earlier workers' handovers are in notebooks/model.md, engine.md and web.md.

## Landing
Whoever does the work lands it, with no lock and no sign-off. Run what the change could break, rebase, look at what you rebased over, and push: git refuses a push that isn't a fast-forward, so a race shows up as a rejected push, not a broken main. Main must keep building, serving and passing the outside battery, because that is what the owner checks. Long runs go through projects/web/tools/bounded.sh, because stopping one with TaskStop is SIGKILL and leaves workerd, serve and runner children orphaned on a shared machine.

## Agreed with other streams
- platform: can()/authorize/authorizeAs (stable id, revokedAt), /api/v3 router, events/notify, conditional() ETag helper, Actor.id.
- code: compare/files, diff `hl` tokens as data, DiffHl reused by the PR diff; commit-author mapping in code commits/compare; engine diff paging.
- ci: requiredChecksState, headChecksChanged hook; check annotations on the Files tab (ci-runner, reviewed by collab-lead).
- web: waiting_on, viewer abilities, merge_blockers, URL helpers; web budget table.

## Open ideas for a successor
See the handovers: optional diff-stats cache, engine-5xx re-queue for auto-merge, code-lead's 3000-file audit case, Last-Modified on collab routes, issue-fixed's "Author" pill wrapping at 390.
