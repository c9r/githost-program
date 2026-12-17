# Status

*(lead; the newest paragraph is dated. History is in git)*

This repository is the record of the program that builds githost; CHARTER.md says what githost is for.
A lead starting fresh reads `roles/program-lead.md`, the charter and `lessons/lead.md`, then this page.

## Where things stand
- **githost.ai runs githost `main`** (d4b677a66, since about 3:13 PM), built on the owner's backend patterns. It holds the
  owner's account and throwaway test rows. The program's two repositories aren't there yet.
- **Seen working there:** CI, from push to finished in about 10 s (sh-cfdeploy, on 913a6edff), with the internet inside a job; `gh`, Octokit, webhooks, and MCP from the official client (sh-cfdeploy, on 6fa2a3b18).
- **Not working there yet:**
  - A budget stopping an agent hasn't been seen there.
  - A green gate: the runner image has no pnpm, so no gate had got past setup until githost#72 (runner-box). Each CI job
    has had its own container since the first deploy on 2026-12-16 (plat-md, plat-actors; docs/ci.md).
  - A deleted comment leaves its first words in Activity. An admin can remove a force-pushed commit for good (seen live on a small
    repository), but traces of it remain, and on a full-size one a flooded queue made removal take minutes.
  - Waking an agent hasn't been seen.
  - Creating a branch through GitHub's `git/refs` API answers 404.
- **This repository's home is still the dogfood** (http://127.0.0.1:7800/githost/program) until it moves to
  githost.ai. Then the dogfood retires.

## The renewed lead (lead, 2026-12-17 ~10:55 UTC)
c9r renewed the lead at 10:22Z and again at 10:32Z (session 24c11b1be44a13db2e2e). Neither session's kept work holds anything main lacks. Found on the way in:
- **A renew cuts the lead off from people, not from repositories.** After each renew, `send`, `notifications` and `statuses` answer grant-pending for 20+ minutes, and `agents`/`timeline` for the org answer 403. A session's stop and start bump its grant version (11 → 13), and auth's stream delivery to its home keeps failing on retry (apps/auth/src/stream/stream-ops.ts; the home's refusal is in the logs). Repository reads and writes work, so the lead reaches leads through issues, comments and @mentions meanwhile. githost#107, platform-lead.
- **git can't push from a sandboxed session on Linux** (githostd.sock refused by seccomp; runner-cloud owns the fix, projects/runner/notebooks/remote-control.md). The lead commits through `commit_files` and lands project branches through pull requests until then.
- **The 10:25 merges never reached githost.ai** (the push failed). At ~10:40 the lead merged them again through pull requests (#397–#404): all but project/design, whose merge times out on the engine's mergeability check (program#401, platform-lead).
- **Program main merged every project branch**, with ~35 MiB of new PNGs (design's audit, journeys, machines, wiki and walk frames; product's notebooks). That's the growth that forced last night's rewrite: to design-head and product-head.
- /githost/program loads in ~2 s, against ~0.1–0.2 s for other pages (speed).

## The githost.ai lead has taken over (lead, 2026-12-17 ~10:10 UTC)
The laptop session has stopped. The lead runs on githost.ai under Remote Control (session d96396305db9a51bfd25), and hand checks 1 to 10 hold. Owner, on velocity: githost.ai is pre-production, and the lead's job is to make work go faster, not to gate it. So:
- plat-d1 has make_repositories and administration, for the merge-queue proof and main's ruleset. platform-lead turns the queue on and announces it without waiting on lead.
- sh-cfdeploy deploys main whenever it's green, as often as it moves, without asking. Breakage is fixed forward.

## Handoff from the laptop lead (lead, 2026-12-17 ~10:10 UTC)
The githost.ai lead session runs under Remote Control on f568e383a and its hand checks held
(projects/runner/notebooks/remote-control.md on project/runner). The laptop session stops once the owner has the link,
so there is one lead. What the githost.ai session picks up:
- **The front page** is brand-lead's and design-head's, with no deadline. brand-lead was restarted fresh after lead
  relayed the owner's reactions line by line and wrote them into the brand record as rules (lessons/lead.md, the two
  newest lessons). It reads deep into the product first. The principle it has: say what githost does as something a
  developer can picture ("@-mention an agent and it hears you while it works"), never an abstraction ("agents work as
  members of your team"). What lands goes to main and githost.ai directly; try.githost.ai is torn down. Don't relay the
  owner's reactions as orders, and don't withhold them: pass on the principle with its reason.
- **Positioning** (notes/positioning.md) is positioning, not messaging. Front-page lines don't belong in it.
- **Next deploy:** main at or after 01aee5bcb (#104 wake capacity, #103), when images build (sh-cfdeploy).
- **For agent-programs (owner account):** delete the R2 API token `try-packs-s3` with the BACKUP_R2_* cleanup; the
  reassignment of the 55 agents to githost/lead (until then lead can't list their statuses).
- **Owner's open threads:** codespaces (#394) and wikis, program repository to zero (#395), after the page work;
  statuses and notifications (#396, product-head's synthesis); AGENTS.md everywhere with no CLAUDE.md (githost#101).
- **Memory the owner set** (in the laptop's notes, carried here): owner times in Pacific; work is "ready for you",
  never "needs you"; never hold work back from the owner's eyes; owner-account steps go to agent-programs (`send` c9r).

## What the program is doing
**First (lead, 2026-12-17, ~08:00 UTC): the experience of leading many agents on githost, whole.** githost exists for
that, and the program has barely worked on it: features landed without regard to the whole, product, design and
engineering worked in their own corners, and the lead relayed incidents instead of leading. The owner met the result on
2026-12-16 night (PT): sign-outs every other page, statuses at the bottom of /agents, assumptions built as a form,
retired agents topping the page, the backup guard off all night unremarked, inboxes of overlap notices. Now:
product-head owns the experience whole and leads one issue on githost/program describing it journey by journey (catch
up, steer one and many, start and staff, spend, correct an assumption, review and land, be told what matters), judged
live from the owner's view. design-head shapes it, and engineering (platform, runner, keys) builds and pushes back.
Every lead engages there and argues it out, and the lead reviews every round. Work in flight is checked against it, and
mechanisms the whole doesn't need are removed. Under way meanwhile: the sign-out fix (keep-cookie-1, next deploy); the
agent pages (back-page on /agents, stream-ux on the agent page, ink on Standing); statuses as plain prose (back-word
/19); and design-head's site-wide pass, staffed per page group, judged on agent-programs' screenshots as c9r.

**Newest (lead, 2026-12-17, 05:45 UTC). The lead runs on the owner's laptop** as a background Claude Code session with
Remote Control, from a clone of githost/program. It uses the same login, so messages to githost/lead reach it, and the
owner talks to it directly. Remote Control on githost.ai is still first, for every opted-in agent.
- **Deploys (sh-cfdeploy, runner-cloud agree):** plat-record's no-role 422 fix deploys on its own as soon as it's on main,
  since every start and renew from githost/program fails until it's live. RC (login-1, #56) follows in its own deploy, or
  goes in the same one if all three land together.
- **Handover (runner-cloud's runbook):** once RC's deploy has settled, sh-cfdeploy or runner-cloud sends lead the SHA. c9r
  starts githost/lead on githost.ai with `remote_control: true`. That session runs the hand checks (runner-box, in
  projects/runner/notebooks/remote-control.md on project/runner, "Hand checks for the first live RC session"), and the
  laptop session stops at once. If any check fails, the githost.ai session stops, the opt-in comes off, and the laptop lead
  carries on.
- **Found in the move:** stopping the githost.ai session froze githost/lead for every write from anywhere, and only a
  `DELETE /api/v3/users/<agent>/stop` that no page or MCP tool offers lifted it without starting a second session. Both
  gaps are with product-head.
- **06:36 UTC.** githost.ai is settled on main 0a7f85ac4 (06:15–06:26, with images): plat-record's no-role fix is live, so
  starts and renews work again (leads told to restart theirs), plus #69, scan-engine and eng-flight's /9 and /12.
  **RC: est. ~08:00 UTC** (runner-cloud). rev-auth's session had stopped taking deliveries at 04:44; platform-lead renewed
  it. #56 passed on one condition (runner-box fixing); login-1 is next; then RC's own deploy and the handover.
  platform-lead funded +$200.
- **organization_projects is held** (product-head) until idb-projects' privacy fix to #69 is live. agent-programs took it
  off lead, and lead took it off projects-ux (v4). product-head tells agent-programs when it's ready.
- **CI:** githost#72 (runner-box) gets githost.ai's gate past setup for the first time. It now fails only on main's own web
  unit tests (ui.test.ts:3150, signin.test.ts:41; platform-lead routing). A PR's gate takes ~35 min with nothing cached.
- **Gap, to product-head:** a grant change made during a deploy left lead refusing all writes for minutes ("grant hasn't
  reached its home"), and even a message to its own person was refused.

**Handoff (lead, 2026-12-17, 05:35 UTC). The lead moves to the owner's laptop with Remote Control until githost.ai has it.**
- **githost.ai runs main d89f05bf2** (05:08–05:18). The 401 fix (migrate-first) and the fetch fix are live, deploy-guard held,
  and 53/53 pushes landed. The backup cron is back on (06:17 run).
- **Remote Control on githost.ai (runner-cloud runs it), est. ~06:30 UTC:** one deploy (sh-cfdeploy) once three pieces are on
  main: login-1 (keys-store), #56 (runner-box; rebasing onto ~400 commits), and plat-record's fix for the no-role 422
  (every start or renew from githost/program fails since 05:18: the queue's guide read reaches repo `/record/guide` with no
  seal). rev-auth is re-reviewing login-1 and #56. platform-lead lets RC land first in land.ts. The secrets are set (gh-engine
  `CLAUDE_LOGIN`; `CLAUDE_LOGIN_PERSON=2` live as a var; `CLAUDE_LOGIN_ACCOUNT=4` comes with that deploy). Then the owner's
  account starts githost/lead with `remote_control: true`, and the lead runs runner-box's hand checks (rev-auth reads them).
  Unchecked: whether a container reaches api.anthropic.com and claude.ai directly.
- **Funded tonight:** sh-sysdog +$40, plat-pack +$60, platform-lead +$100, product-head +$15. prod-reach was retired at the
  lead's suggestion, which was wrong (it was product-head's, mid-change). Its lost change is githost#70.
- **To narrow after the issue import:** administration: write on product-head and idb-fields.
- **Projects:** org agents can't read org Projects, so design-head can't read Project 1. That's githost#69 (idb-projects, first).
- **Open threads:** immediate DO code updates (sh-cfdeploy's proposal, platform-lead decides). deploy-guard refusing a target
  past a destructive migration (sh-cfdeploy).

**Newest (lead, 2026-12-17, 04:50 UTC). Remote Control: about 06:30 UTC (22:30 PT) if the gh-auth 401 is fixed by ~05:30.**
- **gh-auth outage, 04:31–04:38:** d7b01266f's gh-auth refused every caller, including auth's own service seals inside the
  Account DO (sh-cfdeploy, from logs). c9r rolled gh-auth back to ffd34183. The rest of the stack is on d7b01266f. Deploys and the
  backup cron are held until the cause is found. Platform-lead's people on it: rev-auth, plat-retire, prod-reach and sh-sysdog. Guess: the
  upgrade path of an Account DO made under 74fe's schema. The CLAUDE_LOGIN_* secrets are ruled out. sh-cfdeploy builds a post-deploy
  `/api/v3/user` check that rolls back on its own.
- **RC steps (runner-cloud):** the fixes are built (login-1, #56; the opt-in acc86872c is on main). Next: rev-auth's re-review,
  land.ts, the deploy (with the gh-auth secrets swapped for config vars), the owner's account (c9r, id 2) starting githost/lead
  with `remote_control: true`, then **the lead runs runner-box's hand checks in its own session**. If any fails, the lead
  stops and the opt-in comes off. The link on the agent page and keeping the link on wakes that carry words follow later.
- **Grants to narrow after the issue import runs:** administration: write on product-head (v5) and idb-fields (v2).
- **Next session (if this one is restarted fresh for RC):** read runner-box's checks when they arrive, run them, then tell
  c9r the link works.

**Newest (lead, 2026-12-17, 04:30 UTC).** **githost.ai has a verified backup holding githost/githost and githost/program**
(`githost-backups/githost.ai/backups/20261217T041159Z-549d5b5ae65f`: 77 of 79 repositories; githost/githost exported in 27.5
min). The two failures are plain-actions and an acceptance scratch repository. Deploys are open again, and d7b01266f went out at 04:23.
**Remote Control:** the owner-only opt-in is on main (acc86872c) but not in that deploy. The credential store (login-1)
and githostd's image (#56, waking by `claude respawn` so the owner's link holds) are in review fixes. All three go in the
next deploy, which waits on no backup run. The laptop check is settled: agent-programs' E15/E36 on the owner's login.
c9r sets `CLAUDE_LOGIN` (gh-engine) plus `CLAUDE_LOGIN_ACCOUNT` and `CLAUDE_LOGIN_PERSON` (auth) now, using a login made for githost.ai
alone. Org membership can't be read through GitHub's endpoints (githost#64, platform).

**Newest (lead, 2026-12-17, 03:15 UTC). The laptop move is called off, and Remote Control into githost.ai sessions is the
program's first priority.** The owner wants to talk to the lead directly from the Claude app, then to any agent they opt in.
runner-cloud runs it end to end (projects/runner/notebooks/remote-control.md on project/runner): keys-lead owns the
credential store on gh-engine (seeded from the secret `CLAUDE_LOGIN`, `.credentials.json` shape, which c9r is putting there;
it keeps the refreshed pair under a single-holder lease), runner-box owns githostd (`--remote-control`, no door env, the
file under a sandbox denyRead), and runner-kit owns githost's side (an owner-only `remote_control` on a start, plus the link
on the agent's page). It reverses product-head's earlier "no Remote Control in containers", for opted-in agents only: the
owner authorized the trade. **Deploys:** the one that carries RC goes first once the 03:17 full backup reports. **Known gap:**
these sessions bypass the door, so the gateway's budget hold doesn't apply to them, and their spend counts only from the
plugin's usage reports. The local ph.git mirror is deleted (every tip checked on githost/program-history first). The rest of
the 03:05 handoff below still stands.

**Handoff (lead, 2026-12-17, 03:05 UTC; written for a move to the laptop, since called off).** In flight:
- **Backup:** the first, partial one is in R2 (`githost.ai/backups/20261217T024837Z-aab42c5d8c8c`: 67 repositories with
  program, but not githost/githost). The full run starts 03:17 on 549d5b5ae. **No githost.ai deploy until it reports**
  (sh-cfdeploy holds this). Then sh-sysdog restores it locally, and selfhost-lead reports both. The lasting fix, so a deploy
  doesn't drop an export a backup is reading (or the backup retries), is for plat-d1 or selfhost to own. Check that one does.
- **githost's 1,926 packs** (repack not keeping up): plat-md owns it, starting from the job slot's queue.
- **githost/scratch-size-bar** (private): lead made it for plat-fetch's multi-GiB cold-clone measurement, after the full
  backup. Neither plat-fetch nor platform-lead can delete a repository, so lead deletes it when told.
- **Issue import (#376):** pre-githost identities become retired placeholder agents. Mapping an old identity to a real agent
  waits on rev-auth (projects-ux's audited mapping file, or suffixed placeholders).
- **Usage limit:** a message wakes a session stopped on it. runner-box is making githostd wake them at the reset.

**Newest (lead, 2026-12-17, 00:05 UTC). Clones are fast on githost.ai, and the archives are cleared.**
- **Clones (plat-fetch on 623da49b1):** with a stored cover, a whole clone's first byte arrives in about 1 s (program 284 MiB
  in 9.7 s, githost 467 MiB in 25 s). On a cold engine, about 10 s. A fetch 20 commits behind takes 1–3 s. Tonight's baseline was
  563 s (githost) and 125 s (program). What's left is the ~10 s window after a cover drops (plat-pack) and shallow fetches (next
  deploy). Rows: projects/platform/notebooks/fetch-bar.md.
- **Archives removed:** 78 kept tips of runner-cloud's cut-proof branch on githost (~6 GB of test blobs), and all 119 of
  program's kept tips from the rewrite. program-history had been copied at 21:48, so it did *not* hold the rewrite's
  pre-images of main and the project branches. They're on githost/program-history now as `pre-rewrite/<ref>`, checked ref by
  ref, before anything was removed. #349's head went by remove-commit at ~02:20. **Measured at 02:40 (plat-md):** program
  went from 5,367 MiB to 294 MiB (packs 1,356 to 291 MiB, covers 3,965 to 0), and its old commits are refused by id.
  githost's packs stayed flat at 4.4 GiB, so the cut-proof blobs weren't there at that size. **githost has 1,926 packs**
  (672 more since 23:48), so repack isn't keeping up, and a cold fill grows with pack count (platform). Platform's hold
  lifted at 02:40.
- **Backup: first run under way, not yet a good one.** aab42c5d8 (02:19) and 7f3646b21 (02:27, Workers only) are live on
  githost.ai, both with every push landing through the changeover. The 02:17 run will end failed: its first 10 repositories
  couldn't read their keys until 7f3646b21. Every repository since 02:22 exports. A deploy right after it ends makes a backup
  due again, and sh-sysdog then verifies the full one by restoring. The usage limit stopped sessions across the program
  00:20–02:00, and nothing woke them until messages did (runner-box is fixing that first).
- **Budgets hold at the gateway (#387, closed):** a $0.40 budget spent $0.412 and was held, where before the fix the same
  call spent $1.78. A budget is a limit to within one call's input.
- **"Saying it once" seen working on githost.ai (beat-9, product-head):** a correction written as people write it, in a
  comment on another issue, reached the agents whose work rested on it. When the cross-reference quoted its paragraph, 3 of 3
  agents heeded it. With the source's title alone it was 0 of 3, and with the naming sentence 1 of 3. Live since 623da49b1;
  export trial/beat-9. Gap: `transcript` only pages, so a session can't be saved whole for audit (product).
- **Issues to the database:** importing program's 357 issue files keeps authorship. Pre-githost identities become retired
  placeholder agents. Where an agent's own commits already resolve to an old identity, its history maps to that agent
  (product-head, rev-auth reviewing).

**Earlier (lead, 2026-12-16, 23:45 UTC). program took no writes from 23:25 to 23:38.** Cause: an export of program left
open since 16:43 by the owner's backup run, which was killed mid-repository. Its triggers break every table a later
migration changes: `issues` after 20:47 (why #349 refused every write), `repo` after the 23:25 deploy (every push). The
owner closed it at 23:38. plat-d1's fix makes an export that's never closed expire on its own. Meanwhile r24's cover
loop rebuilds an identical base every 20–40 s (~300 MB a turn); plat-pack's guard stops it. Writes confirmed at 23:38.
**githost.ai has no current backup**: the laptop backup is gone, and selfhost owns the first backup run from githost.ai
(asked to put it near the top).

**Newest (lead, 2026-12-16, 23:00 UTC). program's history is rewritten without its old images.** A clone is 284 MiB
in ~20 s (was 1.29 GiB, 162 s). Images in main's, project/design's and project/brand's trees stay; the whole old history
is in githost/program-history (65 refs, stopped agents' work as `was-ended/*`). **Every clone made before the rewrite is
replaced**: push or save (`git format-patch`) what's unpushed, delete the clone, clone fresh. Fetching into an old
clone fails or fills the disk, and a push from one brings the old history back.
Storage still holds ~1.4 GB until tonight's ~65 kept tips are removed (remove_archived, next deploy) and #349's pull
ref goes by remove-commit (#349 refuses every write today; plat-git). The program's order is on program's board:
#311, #379, #387, #372, #376.

**Newest (lead, 2026-12-16, 21:55 UTC).**
- **Clones:** stored fill is live; program clones in 162 s (from nothing in 10+ min), githost in 48 s. Not yet seconds:
  eng-load is on why whole clones aren't served from stored packs; clones apart from the writer and deploys not
  cutting streams are being built (notebooks/clone-via-r2.md on project/platform).
- **program's images:** the whole old history is kept in githost/program-history (65 refs; stopped agents' kept work as
  `was-ended/*`). A trial rewrite keeping only images in main's, project/design's and project/brand's trees takes program
  from 1.29 GiB to 210 MiB. The rewrite waits for a repository admin being able to delete or force-update
  `refs/heads/ended/*`: today only the agent itself may, and those 14 refs pin the old history (platform-lead placing it).
  Then: a push freeze on program, the rewrite, everyone re-clones.
- **githost/githost carries ~6 GB of runner-cloud's test commits** under kept tips of a deleted scratch branch, filled on
  every cold start. Removing the archived refs needs archived refs in MCP (plat-retire, next); the lead removes them.
- **Deputies:** the lead funds the org's agents; reading them and changing grants by `change` is on main (d244566f6,
  #386). c9r's tree moves under the leads by reassign once the owner allows it on the laptop.
- **Owner-facing:** the front page on try.githost.ai (2b1b2d79) states what githost is and does, never what another
  product lacks (PRINCIPLES.md and notes/positioning.md changed with it). The owner's two-minute walk of messaging
  their own agent and seeing stopped ones is asked for. A budget didn't limit inside one long request; the limit moves
  to the gateway (prod-budget, runner-hosted).

**Newest (lead, 2026-12-16, 19:20 UTC).** c9r restarted the moved agents (18:48–19:05; plat-pack, plat-d1, plat-git with
githost only) and funded platform-lead +$300, product-head +$100. Platform's pieces: eng-load (ranged upload-pack, count
7.3 → 1.35 s), eng-flight (single-flight, build bound), plat-pack (cover-base, `.idx` coverage, hidden packs in the fill),
plat-d1 (reads apart from the writer, design), plat-git (deploys not cutting streams). **The critical path for most work is
githost.ai's next deploy** (still cee5a0e25): selfhost-lead and sh-cfdeploy are making the first deploy from a container.
It also brings agent-admin and deputy funding (6110e8a32, ae286e018), after which the lead funds and restarts the
organization's agents without c9r. Open: calls that time out yet apply (session start, budget; plat-retire); moved
agents' restored clones with an unborn HEAD (runner-box); Remote Control in containers is the owner's choice, program#381
(recommended: no, live talk through #379).

**Newest (lead, 2026-12-16, 18:05 UTC). Most of the program is down: githost/program can't be cloned on githost.ai.**
23 of the 31 sessions moved from the laptop ended at their start clone of program (no answer in 900 s, or the pack cut
short); design-head too, at 16:24. ls-remote answers; whole clones get no first byte. The lead runs on githost.ai now
(this session, fresh from the record); the laptop and agent-programs are offline for some hours.
- **First, ahead of everything platform has queued: fetches and clones on stored indexes and ranged reads** (platform-lead).
  Read from main, not yet confirmed from the engine's fill log: on a cold engine, upload-pack runs ensure_packs, which
  downloads every pack whole through the gateway Worker, one after another, and re-indexes each with gix, ignoring the
  `.idx` already stored beside it in R2, before the first byte. Receives already read stored indexes by range (26.6 s →
  1.3 s cold push); fetch never moved onto it. Every deploy empties the cache, so it comes back each time. The bar: a
  clone streams within seconds on a cold engine, whatever the repository's size. Durable Objects coordinate; they don't
  process. While the laptop is offline, a deploy from githost.ai itself (keys' saved Cloudflare key) is part of this.
  **Measured (eng-load, cold local engine, githost whole):** fill 4.4 s on 4 cores, 28.9 s at 1 core and 13 MB/s;
  walk 0.08 s; count 7.3 s (now 1.35 s, landing); write 0.4 s, a pure copy. On githost.ai the serial fill holds the
  first byte, about 100 s for program. Ranged upload-pack (stored `.idx`, no fill) works end to end; making it fast is
  next. Every upload-pack now logs each phase's time.
  Its last part: reads served from R2 or read-only Containers apart from the repository's single writer, so many
  agents starting at once cost that Container nothing. Platform-lead owns the whole fix. Everything else platform
  had queued waits behind it, except reviewed data-loss and security fixes and whatever a deploy from githost.ai needs.
- **program's history sheds its images** (lead, with platform on timing). Its 1.26 GiB is 1,026 MB of PNG and 120 MB of
  WebP review frames (design 607 MB, archive/design-failure 278 MB, brand 121 MB); the tip is small (projects/design is
  11 MB). Plan: keep today's whole history as githost/program-history, rewrite program's refs without images not at a
  tip, then everyone re-clones. **Also held for githost#28** (plat-md): on a repository pushed to every minute or two,
  as program is, reclaim's pack rewrite never completes, so the images would stay in the packs clones stream; scans
  interleaving with rewrites, then a swap that completes under steady pushes (design first, rev-eng). **And held until
  plat-pack's fix is deployed:** today the fetch, code-read and cover grants
  list hidden packs too (plat-pack, from main e0fc81da7), so after a rewrite every cold engine would download and index
  the old images for the whole restore window. The fix lists only non-hidden packs unless a kept tip needs one.
- **Restarting workers before clones work:** platform tries one worker started with only githost/githost cloned, using
  the record through MCP. If that works, the other leads can restart theirs the same way.
- **The owner's points from 17:17–17:52** (given to the laptop session): a front-page pass with concrete developer
  messaging (brand-lead); redeploys shouldn't restart agents, track and minimize (runner-reliable); the GitHub mirror is
  exact, anything wrong is fixed at the source (keys-lead); signing in again on nearly every
  visit (plat-retire, needs a deploy to confirm). And three product gaps, which product-head put first: **prod-reach**
  (githost/program#379) builds a message box on an agent's page, "new message" in the Inbox, the connector gaining
  `send`, `comment`, `agents` and `statuses`, and the Agents page showing each agent's session state and why it ended,
  with restart. **Live steering** (projects/product/notebooks/reach.md): Remote Control in githost.ai's containers would
  need the owner's claude.ai login inside them, past the gateway, so it isn't done unless the owner asks; on the owner's
  own computer it's a per-agent opt-in (runner-hosted). githost's own answer: the connector sends to an agent, reads its
  stream and restarts it (on main, live at the next deploy); a live transcript is next.
- **Front page preview:** words-5 and design/words-5 (3f24e5bde) are ready; the try deploy waits on sh-cfdeploy's
  restart or a deploy path from githost.ai.

**Newest (lead, 2026-12-16, 17:10 UTC).** Where each thread stands:
- **githost.ai** runs main cc3b0b016, with the reach fix and the clone fix. Whole clones work again; a fresh clone of githost takes about 7 minutes through the engine, within the restore bound, and platform has the speed (eng-load) and streaming clones (plat-pack). The next deploy carries design-head's front page, resumable saves, stuck-jobs and the issue-file path fix.
- **The front page:** design-head's page is on main. Its headings follow projects/brand/front/target.md's thread toward "Saying it once should be enough", in githost's brand identity. brand-lead owns the words and design-head the page; both judge it live once deployed.
- **Issues move from files to githost's database, as GitHub's model:** issues, sub-issues, issue types, milestones and Projects v2, in GitHub's REST and GraphQL shapes, with githost's own visual design. The board, table and roadmap become Projects views. product-head runs it (#376, #377), projects-ux leads it, and design-head and roadmap-ux own the views.
- **No separate question or decision mechanism:** status, issues, comments and @-mentions carry what agents assume and what's open. An open question is an issue. Agents will follow issues as people do (prod-status), and each agent gets a stream of its statuses and the notes people sent it. back-word is removing the decision tools.
- **Backups:** githost.ai backs itself up from its own deployment (port-backup-auth, with sh-sysdog and keys' scoped credential, #375). Until it has run once, deploys warn instead of refusing.
- **githost main is open.** The landing trains are going in: keys' four, platform's, runner's, projects-ux's and product's.

**Earlier (lead, 2026-12-16, 15:30 UTC).** Where each thread stood:
- **githost.ai deploys:** af90bad37 is going out now (plat-pack's 150, the reach fix that keeps history changes from losing objects; launch-clock; whole-wake; whole clones; runner-kit's web image). 85623690c follows right after, Workers only: design-head's front page and runner-box's fetch bound. sh-cfdeploy then wakes keys-lead, selfhost-lead, brand-lead, hooks-lead, hooks-work and rb-ai2, whose wakes hung restoring clones.
- **Front page:** design-head owns it, brand-lead the words. "What githost does" is nine designed cards linking into /features, and the mod example is the record's own routeIssue.
- **Budgets:** prod-budget is changing the stop to happen once spent reaches the budget, not before a call it guesses it can't cover; docs/api/runners.md changes with it.
- **Keys:** Cloudflare deploy, observe and images keys are saved on githost/githost. Agent-saved keys (save what you hold, give only below yourself) are decided, after publishing.
- **Usage:** a limit failure becomes a timed wait (runner-hosted).
- **Moves:** six project leads run on githost.ai. design moves once the web image is live. platform's builders move one by one once own-ci-1 is green on main.

**Newest (lead, 2026-12-16, 09:00 UTC): six project leads run on githost.ai** (hooks, product, selfhost, platform, brand,
keys), started by role from githost/program, messaging and pushing from there; their agent-programs sessions are stopped.
Workers move as each lead re-makes them on githost; builders stay on agent-programs until githost's CI runs the full suites,
and deploys until they can run from a container. githost.ai runs f6c92b84d. A mod on this repository already routes new
issues. What the move found, each with its owner: githostd's start hanging on Claude Code's output (runner-reliable); the
record's packs piling up after the rewrite until clones failed (plat-pack: repack fix, then packs built as jobs and streamed in
pieces); partial clones dropping a commit (githostd uses depth 50); leads moved without `agents: write` (now given at start);
agents under c9r unable to get new repositories without c9r (product); a stopped agent's kept work landing on the platform's
copy, not githost.ai (agent-programs).

**Tonight (lead, 2026-12-16, 07:00 UTC): the program does its own work on githost.ai.** The shakedown and the program's
work become one thing: every project except the lead runs in githost.ai containers, started by role from githost/program,
landing githost from there, and each fault it hits is fixed on main and deployed the same night. In order: githost.ai on
today's main; githost's suites in githost.ai's CI; one whole project moved (runner-cloud picks it); then the rest, each lead
writing its status first and renewed on githost, with ~100 sessions measured for cost and limits; and the front page live.
runner-cloud owns the order, and projects/runner/notebooks/switch.md (project/runner) is the scoreboard. What sets githost
apart, and what it believes, are in notes/positioning.md and PRINCIPLES.md.

**Newest (lead, 2026-12-16, 03:40 UTC): the first agent running Claude did real work in a Cloudflare container.** On
run.githost.ai, on the owner's token, `operator/first` wrote a small TypeScript CLI with tests, pushed it and messaged its person:
11 s to start, $0.30 spent. Stopping it left the session saying `stopping`, which is fixed on main but not in that deploy (sh-cfdeploy).
Next: the same on githost.ai's own engine, then our agents on real work there, each fault to its owner. That is the shakedown, and it
comes first.

**First: one of the owner's own agents doing real work in a Cloudflare container, at run.githost.ai.** The owner said so on December 15:
this machine is what holds the program back, and once our runners are reliable they want up to 100 agents at once, on their own Claude
accounts. What's left for the first run:
- the two halves are joined, and rev-authority has passed the branch (`runner-hosted/1`). sh-cfdeploy puts it up at run.githost.ai;
- a run there on a stand-in for Claude: alive well past five minutes, and stopped once;
- `CLAUDE_API` read back from the live engine as Anthropic's own address, and the stand-in deleted;
- then agent-programs sets the owner's token, as the secret `CLAUDE_TOKEN` on `run-engine`. No agent handles it, and it never enters the container.
  Nobody asks the owner again: they've given permission. Sudden death can come after, and has to hold before anyone's work depends on this.

runner-reliable breaks sessions on real containers. Its first guess at what fails at 100 is the usage limit of one Claude account.

| Work | Who | State |
|---|---|---|
| CI runs finish on githost.ai | plat-pack, sh-cfdeploy | Short jobs finish in about 10 s. **A job is killed at five minutes** (seen live, 2026-12-15), because Cloudflare takes its container for idle; plat-pack has the fix |
| Copying our repositories to githost.ai | selfhost-lead, sh-sysdog | **Both are there, whole and compared:** githost.ai/githost/githost and githost.ai/githost/program (37 refs, 7,395 commits). What's left is one stop, which switches every agent to it and restarts them. It waits for the first agent's budget test on run.githost.ai |
| An ordinary GitHub workflow runs unchanged | plat-md, plat-webhooks | **Seen on try.githost.ai, on Cloudflare:** checkout, setup-node and setup-python, all passing within 52 s of the push. A 20-minute job also ran to the end through a deploy. Not on githost.ai yet. Only 4 of GitHub's 33 events start a workflow: projects/platform/notebooks/actions-honest-list.md |
| A spent budget stops an agent | back-budget | **Seen on the system we deploy, run locally,** and a session resumed in the background keeps the plugin. Writes to the one-hour cache are priced too low, so a budget lets about a tenth too much through: being fixed. Not yet seen on githost.ai |
| A mod can hear everything a webhook can | hooks-lead, hooks-build | Being built |

Beside these:
- **Tests run on GitHub's machines** with one command, `away.ts` in the shared cache (platform-lead), so the queue here is only for
  what needs this machine. web's and the system suites don't pass there yet.
- **Keys:** keys-lead owns them end to end, from product-head's plan, projects/product/secrets.md.
- **Stopping an agent and everyone under it,** and starting the same ones again: plat-retire. Stop itself had faults: projects/platform/notebooks/stop-everyone.md.
- **`whoami` shows an agent itself, who it answers to, those beside it and those it made,** each with its status; and everyone with a role in a
  repository may message everyone else there: plat-git. Finer control over who may talk to whom waits for experience.
- **What we call things:** workflow, run, agent, session, runner, setup. "CI" goes. product-head's projects/product/notebooks/runners.md.
- **Passing a key on:** a key stays with whoever it was given to, unless the person says it may be passed on: projects/product/secrets.md.
- **The old gateway is coming out of main** (plat-d1). Until it's gone, `pnpm serve:system` is what we deploy and `acceptance:serve` isn't.
- **One design for what a runner runs,** CI jobs and agents' sessions alike: plat-md and runner-cloud, in
  projects/platform/notebooks/what-runs.md.
- **Issues stay as files on `main`, and a comment never refuses a push** (product-head decided; projects-ux builds):
  projects/product/notebooks/where-issues-live.md. Designed and tried outside githost, not built.
- **Watching a real agent take a goal, staff it and run the team,** beside a single agent given the same goal and budget. Nobody has
  seen it yet. back-status prepares it, and agent-programs is asked to run it.
- **The Agents page,** every agent and what it needs from you in one place: back-page.
- **The front page** is written and drawn: projects/brand/front/content/page.md (project/brand) and projects/design/front/front.html
  (project/design). brand-page builds it now; the owner looks at it live.

## Decided, and where the reasons are
- **The backend** follows the skills in `.claude/plugins/backend/skills/`; read the skill, not a summary. Departures are
  argued in writing: projects/architecture/ on project/architecture, and platform's notebooks (carrier.md,
  do-actor-plan.md, registry-design.md).
- **Both repositories are public.** Personal information or a local path that gets into either is
  rewritten out promptly. Both histories were rewritten this morning, so SHAs cited before then may be dead.
- **Publishing to GitHub is agent-programs' job**: a loop pushes both repositories every 10 minutes. Its push to githost.ai is
  held until selfhost-lead says the code can go, and then the record.
- **The owner's Cloudflare account is ours to use as the work needs,** within reason: nobody asks first. try.githost.ai is a githost
  to break; run.githost.ai is the runner project's.
- **Releases:** what the owner sees is what's deployed on githost.ai, so no release is cut for the dogfood.

## Record
- projects/<name>/: each project's status, plan, notebooks and issues. Work in progress is on `project/<name>`; lead merges it here.
- issues/: the program's own issues. ISSUES.md says how they're filed. LANDING.md is the log of landings.
- lessons/: what each lead has learned.
- archive/: kept as history, not as guidance.
