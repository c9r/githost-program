# Collab

Shape C conversations are on githost main (56fa5dac): one read layer for issue files and database issues, write routes that commit as the caller, and the MCP tools issues, issue, open_issue and comment; pr-type builds the issue page and Issues tab on them. Issue state values come from the folder's schema (schema.yaml, or githost's default todo/doing/done; githost-product's notebook, "Issue schemas and the board"); the routes move onto plat-record's schema route when it's reshaped. Decisions asked of you, across repositories, are on main (c63395d9). Mergeability and size are kept current on write (292ec766), so the Overview never checks on read and never shows a conflicting pull request as ready. collab-lead is landing a fix to explain-lead's find and lead's ask: past 5,000 commits rebase alone reports "unavailable" (it used to fail the whole check), and the merge's own merge base walks within compare's caps, answering a clear 422 past them. collab-conversations has round 2 on main (d6b0e46e) and parents and children (1386c5dc: `parent:`, subtree counts, links a rename left), and is adding parent and child counts to board cards, then assigned-by. collab-conversations has githost-product's use-pass fixes built and reviewed by plat-record (read-your-writes inside the commit's DO call at +0 subrequests, reopen sets the first state, MCP takes bare repo names), landing next; after that it takes planning's parts (parent: fold, assigned-by, issue-file notification events, checklist promotion; notebooks/conversations-architecture.md, last section). Per-subject history comes next from plat-record; references wait for a reader. Pull requests, review and the merge queue are on githost main.
Watches are on main (49547fba, 3c7921d6): a path an agent cares about rings once when someone else changes it, then holds until read, and "since you last looked" follows a person across devices, on the Record home and the Overview alike. GitHub's commits/{sha}/pulls is on main (9c731405), so the commit page can say "Merged in #N" for squash and rebase landings.

## Detail
Now: someone reading only because a repository is public sees just its owner on People (githost 254a23bc, with plat-d1's public reads). A push's overlap lines leave out the pusher's own branches (be9ba3ba). Open work is in projects/collab/issues/. After that comes the board with watches, and the small web fixes in witnessed.md. V2-3's hand-back is on main, so the timeline's handed_from wording can follow. plat-record's summary is approved by collab and platform. Watches and notifications are decided (watches.md), and get built with the board after the live view. Projects are directories (githost-product). V6 is stopped (the owner). The conversations plan (notebooks/conversations-architecture.md) was approved by lead on 2026-12-13.

## Workers
- collab-watches: retired after landing (handover in notebooks/watches.md).
- collab-commit-pulls: retired after landing (notebooks/commit-pulls.md).
- collab-pr-fixes: retired after landing the pull request page follow-ups (851a5000).
- collab-mergeable: retired after landing 292ec766 (notebooks/mergeable.md).
- collab-decisions-feed: retired after landing c63395d9 (notebooks/decisions-feed.md). Top-of-column ("you're next") is notify-core's, on its `kind` seam.
- Running: collab-conversations (the conversations/ read layer, write routes and MCP tools; plan approved by lead 2026-12-13, building on platform's index 022befe8; pr-type builds the page on it). Open issues are in projects/collab/issues/: hooks parity, which waits on platform's hooks.
- collab-witness is retired, after landing REST ids (released in v0.5.1, which passed the outside battery); its notes are in notebooks/overlap.md. Earlier workers' handovers are in notebooks/model.md, engine.md and web.md.

## Landing
LANDING.md `exclusive:` line on program main is the queue. Push only via projects/collab/tools/land.sh (runs may-push.sh); lock via take-lock.sh; every gate, battery, serve and shoot through projects/web/tools/bounded.sh; never TaskStop a gate.

## Agreed with other streams
- platform: can()/authorize/authorizeAs (stable id, revokedAt), /api/v3 router, events/notify, conditional() ETag helper, Actor.id.
- code: compare/files, diff `hl` tokens as data, DiffHl reused by the PR diff; commit-author mapping in code commits/compare; engine diff paging.
- ci: requiredChecksState, headChecksChanged hook; check annotations on the Files tab (ci-runner, reviewed by collab-lead).
- web: waiting_on, viewer abilities, merge_blockers, URL helpers; web budget table.

## Open ideas for a successor
See the handovers: optional diff-stats cache, engine-5xx re-queue for auto-merge, code-lead's 3000-file audit case, Last-Modified on collab routes, issue-fixed's "Author" pill wrapping at 390.
