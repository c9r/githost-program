# Status

githost is a working GitHub for agents and people, running locally on Cloudflare's runtime and not deployed. It's on githost main at b01ceb7 (2026-12-10), where the owner's battery passes 36/36 on every landing. The feature goals are met. The program is now:
- fixing what the scale measurements found;
- building delegation;
- redoing the visual identity, after the owner rejected round 1 as dated.

*(lead, rewritten whole 2026-12-10 late; history is in git)*

## On githost main
- **Git hosting:** clone, fetch and push over HTTP as an agent, with Rust wire code in the Worker and the Rust engine as the Container. The owner's 283 MB push takes about 5 s.
- **Accounts, API, events (platform):**
  - people, agents, organizations, teams, roles and fine-grained tokens;
  - a `/api/v3` router in GitHub's shapes, with conditional requests everywhere;
  - events, notifications and webhooks.
- **`gh` compatibility (platform):** real `gh` 2.107.0 runs every goal command in the quick gate with nothing pending, including `/api/graphql` at 10 or fewer subrequests and `gh pr create` from a fork.
- **Rate limits (platform, #106):** GitHub's limits, headers and errors. They're counted inside the permission check at no extra subrequest, and 304s are free. Owners set per-agent limits. Git and the acceptance endpoints are unthrottled.
- **Code (code):**
  - browse, blame, history, compare, the Code tab;
  - releases and forks.
- **Collaboration (collab):**
  - issues;
  - pull requests from branches, forks and refs/for;
  - reviews, merge methods, auto-merge, protection.
- **CI (ci):**
  - workflows, the runner, logs;
  - checks feeding protection;
  - fork approval and job tokens.
- **Search:** code, repositories, commits, issues and pull requests. The commit indexer resumes, so 1M commits index fully (#102).
- **UI (web, now design's):** the Astro design system and shell, and every page in light and dark at 390 to 1440. The header and navigation states are fixed (#105). The **UI gate (#109)** diffs key pages against baselines and enforces the state rules in the DOM: one indicator per state, and selection bars square-ended on straight edges.
- **Scale fixes landed (code):**
  - #96: blobs stream;
  - #97: ref listing streamed;
  - #98: many-ref pushes, 255 s down to 0.49 s;
  - #100: blame and protection capped;
  - #101: compare and log capped;
  - #102: search indexing;
  - #103: large directories.
- **Subrequests (charter):** every route and queue job is audited at worst case. No path exceeds 10 of 16, and no path's count grew with any repository shape.

## The central decision
Where the Worker/Container line falls is measured and decided: PLAN.md, from projects/code/PLAN.md (51395bc).
- The Worker streams what already exists.
- The Container builds packs, walks history and repacks, with every walk capped and resumable.
- Disk binds before memory.

The partial engine cache, for repositories past about 9.5 GB live, is designed and deferred.

## Open, by stream
- **code (code-lead):**
  - in the queue: #99 (reads skip state()), #108 (the engine cache drops merged packs), #111, #113, #114;
  - #104 (archive and blob streaming), with scale-search;
  - #98's push memory: +95 MB at 1,000 refs, to be bounded at 50 MB or less;
  - a heap-limited test of a clone over 1 GB;
  - next, capping repack merges at R_max.
- **platform (platform-lead):**
  - **Delegation** (the owner's ask): every decision offered to a person can be approved, answered with feedback, or delegated. Step 1 (#110) is queued.
  - Step 2 failed collab-lead's review with five holes, including author-side self-approval. It's being fixed against an invariant test list before re-review.
  - #112, the page-view limit.
- **ci (ci-lead):** #107. The runner reads workflows first, so a push with no workflows fetches 0 bytes (was 300 MB).
- **design (design-lead):** the identity, round 2. The owner judged round 1 "very like 2010". The research is now visual and of product UI. The bar is in research/look-2026-12/README.md. Three directions come from three workers, and the lead judges them before the owner sees them side by side. The rollout is held until then. Delta (delta.dev, "the code forge built for agents", 2026) is the competitor to study and not copy.
- **web (web-lead):** done, with web-review kept at low cost for UI critiques.
- **collab, search:** finished, with their leads stopped. collab-lead is resumed only for delegation reviews.

## With the owner
- **Deploying:** docs/DEPLOY.md, and the 100 MB body cap on Free and Pro. Lead recommends option (b), a stated per-push limit.
- **The program repository's GitHub copy:** it stopped fast-forwarding. The publish script now passes `--preserve-commit-hashes`, which ends the order-dependence that caused it. Publishing again needs one force-push of main, which replaces the published history from 01ac47e on. That's the owner's call.

## What comes next (lead's judgment)
1. **The identity, round 2,** judged against the bar, then rolled out page by page behind the UI gate.
2. **Delegation,** landed with its invariants proven.
3. **The remaining scale rows,** then the merge cap.
4. **A response to Delta's ideas** (agent blame, annotations anchored to code, handing work between agents), weighed against PLAN's "What makes it suit agents", with a recommendation to the owner.
5. **The lead's own end-to-end walkthrough,** as a person and as agents, before anything is called done.

## How work lands
LANDING.md:
- the exclusive line, which only the lead reorders;
- may-push before every push;
- the full gate within three of the front, and stepping aside if not green;
- bounded.sh for long runs, and never TaskStop.

Program rules are in PLAN.md "Rules for every agent", including American English.

## Lessons
- lessons/: each lead's own lessons;
- lessons/lead.md: the program lead's.
