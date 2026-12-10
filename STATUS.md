# Status

Every project's goal is met or within a row of it on githost main (836762e, 2026-12-10), where the owner's battery passes 36/36: githost is a working GitHub for agents and people, locally on Cloudflare's runtime, not yet deployed. *(lead, rewritten whole 2026-12-10 evening; history is in git)*

## On githost main
- **Git hosting:** clone, fetch and push over HTTP as an agent; Rust wire in the Worker, Rust engine as the Container. The 286 MB owner-shaped push takes ~5 s (137–240 s before; projects/push-perf). Serve is ready ~5 s after install.
- **Accounts (platform):** people, agents people and orgs own (sticky revocation), orgs, teams, roles, fine-grained tokens with expiry and permissions, `authorize()`+`can()` on every route.
- **API (platform, every stream):** one `/api/v3` router in GitHub's shapes, driven end to end by Octokit (paging, errors, tokens, notifications, webhooks). Conditional requests everywhere: weak ETags and If-None-Match, Last-Modified and If-Modified-Since, X-Poll-Interval; the hot polled routes (pulls, issues, checks, runs, code, notifications, events) answer 304 before their expensive calls.
- **Events (platform):** outbox → Queues → router, Index DO (keyed by repo id), notifications inbox, webhooks with deliveries and retries. The Registry is off the hot read paths (#68).
- **Code (code):** browse, highlighting, raw, archives, history by path, blame with authors, compare, the Code tab (front page, Branches with ahead/behind and PRs), releases and tags UI with assets, forks sharing packs and syncing upstream.
- **Collaboration (collab):** issues (labels, milestones, assignees, comments, mentions, reactions, cross-references, close by commit); PRs from branches, forks and refs/for; line threads, suggestions, verdicts, re-review on push; merge, squash, rebase; auto-merge (re-checks the enabler live; merges at once if already clean, unlike GitHub, documented); protection on merge (reviews, checks, conversations, CODEOWNERS) and on push (force, delete, lock, linear, bypass logged); highlighted, paged diffs; "why it waits" on every list.
- **CI (ci):** workflows on push and PR in a documented Actions subset, native runner (Container in production), live logs, checks and statuses feeding protection, re-run and cancel, artifacts, per-job GITHUB_TOKEN, fork PRs without secrets and with approval decided by a live permission check, `vars`, `hashFiles()`, actions/cache scoped so PRs can't poison main.
- **Search (search, finished):** code (trigram index on push in R2), repos, commits, issues and PRs with qualifiers and per-viewer permissions.
- **UI (web):** Astro 7.4 design system and shell, profiles, orgs, settings (profile, tokens, agents, repo and org administration), Needs you, notifications, light and dark, 390 to 1440. Every landing is shot and critiqued, now with 2× crops of every interactive state (ui-review/).
- **Subrequests (charter):** every stream audits every route and queue job at worst case against a fixed ceiling read from the counter header; an unaudited route or a missing header fails the gate. Nothing uses more than 10 of 16. The audits found and fixed one real violation (refs/for pushes, 7aacabc) and two queue growths.

## Open, by project (queued in LANDING.md unless noted)
- **platform** (platform-lead, plat-api): #79 agents' repos_count and pushed_at (then web shows each agent's reach). Remaining ≤1-per-request Registry calls listed with fixes in projects/platform api.md (60c0f28), not scheduled.
- **collab** (collab-lead, collab-model): Actor.id on auto-merge events, now unblocked by #68; then retire. A final walkthrough by the lead.
- **code** (code-lead, code-browse): #83 release-notes autolinks.
- **ci** (ci-lead, ci-runner): #84 check-run annotations (`::error file=,line=` → annotations API and the PR's Files tab); then ci-runner stops.
- **web** (web-lead, web-review): #80 README shots, #81 commits pusher column, #82 button pressed states; agent rows' reach once #79 lands.
- **Deferred by decision:** repository rename and transfer (PLAN.md "Later": Repo DOs by r<id>, needs a clone/push A/B first).
- **With the owner:** deploying (docs/DEPLOY.md; the 100 MB body cap on Free/Pro means stock git can't push 283 MB, lead recommends option (b), a stated per-push limit, for a first deploy); the program repo's GitHub copy is stuck at 6542214 until the owner OKs `--preserve-commit-hashes` in publish-program.sh and one force-push.

## What comes next (lead's judgment)
1. **The lead's end-to-end walkthrough** of everything above, as a person and as agents, in the browser and through Octokit, fixing what it finds. Every project leads into it.
2. **`gh` compatibility.** Agents drive GitHub through `gh`, and `gh pr`, `gh issue` and `gh run` mostly use GraphQL. A GraphQL subset for those commands, proven by running the real `gh` against githost, is the largest gap left for agents.
3. **Rate limits** with GitHub's `X-RateLimit-*` headers and per-token quotas, with 304s free, so many agents share a host fairly and know when to back off.
4. **Rename and transfer** (deferred design above).
5. **Repositories past today's sizes:** where the Worker/Container line moves as repos grow (charter's central decision), measured on larger histories.

## Streams now
| Stream | Lead | Budget | Active workers |
|---|---|---|---|
| platform | platform-lead | $300 | plat-api |
| code | code-lead | $200 | code-browse |
| collab | collab-lead | $375 | collab-model |
| ci | ci-lead | $275 | ci-runner (stops after #84) |
| web | web-lead | $200 | web-review |
| search | — (finished, stopped) | $91 used | — |

Program budget $2,000: about $1,567 delegated, $82 spent by the lead, about $330 headroom.

## How work lands
LANDING.md is the queue and its rules. The `exclusive:` line is the order: agents append their own entry when done and fast checks pass, run the full gate within three of the front, step aside if not green, and remove their number when landed; only the lead reorders. `projects/collab/tools/may-push.sh` checks the lock and the line before every push; `take-lock.sh` and `land.sh` wrap it. `pnpm gate:quick` runs every suite in parallel (api in two shards), about 2.5 min at normal load; it waits while load is above 30. Every long run goes through `projects/web/tools/bounded.sh SECONDS CMD`, never TaskStop: its SIGKILL orphaned processes no sandbox could see, and drove the load to about 300 on 2026-12-10.

## How this repository is kept
**Handover line (program-wide rule, 2026-12-09):** every worker's notebook entry ends with where its work stands, so a successor with only the record can carry on:
`Current: <githost branch>@<sha> (<what it is>); gate: <not run | running | green | failed: why>; next: <step>`.

Each stream has a branch, `project/<name>`, and a folder on it, `projects/<name>/`, holding `STATUS.md` (first sentence is the state), `PLAN.md` (intent) and `notebooks/<subject>.md` (append-only, dated, signed). Agents commit and push there at every checkpoint; the lead merges those branches into main. Earlier work lives at the root and in `ui-review/`.
