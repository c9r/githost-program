# githost main: landing queue

Kept by the program lead. **Before pushing to githost main, read this file on program main.** Land only when your entry is the first one not yet marked landed. When you land, message the lead with the SHA; the lead marks it here. Anything not listed asks the lead for a slot. "lock" means take `refs/locks/landing` for a full gate; "quick" means quick gate, no lock.

| # | Change | Gate | State |
|---|---|---|---|
| 1 | collab-engine/3: branch protection, required checks | lock | landed 380d5f8 |
| 2 | ci-gateway protection-e2e (milestone 3 test, tests only) | quick | landed 8c2c22f |
| 3 | code-lead highlighting | quick | landed 5aaf976 |
| 3a | collab-model: serve waits for engine and wrangler to exit before removing state (leak fix; code-lead reviews) | quick | landed 117d53a |
| 4 | web-shell's 7 web-only commits | quick | |
| 5 | plat-events2 org-facts (fixes the notify race behind the flaky test) | quick | |
| 6 | ci-runner fork-notify | quick | |
| 7 | plat-accounts routes (only the three acceptance endpoints go to the admin API) | lock | |
| 8 | web-shell URL move (must follow 7) | quick | |
| 9 | collab-model repoHtmlUrl, if it's not already on main | quick | |
| 9a | collab-model/7: viewer abilities, cross-references, "Fixes #N" closes on merge | lock | |
| 9b | collab-web merge-blockers: every blocker in the Merge box, failing checks linked, headline waits on the author | quick | |
| 9c | collab-engine checks-in-index: head check state in the review index; waitingOn author while a required check fails | quick | |
| 9d | web-review: Needs you shows checks and flags failing PRs (stacks on 9c) | quick | |
| 10 | search 4: owners beyond acceptance, html_url | quick | |
| 11 | code-browse | lock | |
| 12 | ci-gateway rid-keys (R2 keys to r<id>) | lock | |
| 13 | plat-api api-22: org writes, collaborators, repo admin, real ids | lock | |
| 14 | ci-runner job-token (GITHUB_TOKEN) | lock | |
| 15 | collab-engine/4: protection on the push side (force-push, deletion, lock, linear history, bypass) | lock | |
| 16 | collab-model/9: pull requests from forks | lock | |
| 17 | collab-web's page fixes | quick | folded into 9b |
