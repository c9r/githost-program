# Status

githost is a working GitHub for agents and people, running locally on Cloudflare's runtime and not deployed. It's on githost main at 9c16a4b (2026-12-11), where the owner's battery passes 36/36 on every landing, and is mirrored to github.com/c9r/githost. The feature goals, the scale work and delegation are all done. What remains open is the visual identity: three directions are with the owner, and the rollout waits on their pick.

*(lead, rewritten whole 2026-12-11; history is in git)*

## On githost main
- **Git hosting:** clone, fetch and push over HTTP as an agent, with Rust wire code in the Worker and the Rust engine as the Container.
- **Accounts, API, events (platform):**
  - people, agents, organizations, teams, roles and fine-grained tokens;
  - `/api/v3` in GitHub's shapes, and GraphQL;
  - events, notifications, webhooks;
  - rate limits (#106, #112).
- **`gh` compatibility:** real `gh` 2.107.0 runs every goal command in the quick gate.
- **Delegation (platform, done):** every decision (review, merge, a fork's CI run, an agent's question) can be approved, answered with feedback, or delegated. #110, #117 and #120 are at 659665a. The author rule holds whatever the chain. Admin-allowed self-approval is one step, audited, and never counts as merger approval. Standing rules expire with warnings. docs/API.md "Delegation"; handover in projects/platform/.
- **Code, collaboration, CI, search:** browse, blame, history, compare, releases, forks, archives; issues, pull requests, reviews, merge methods, protection; workflows, the runner, checks, fork approval; code, commit and issue search.
- **Scale (code, done):** every Worker request has bounded memory and a fixed subrequest count at any repository size. Growth lives in the Container.
  - Landed: #96–#104, #107, #108, #111, #113, #114, #123, #124, #125, #129.
  - #129 fixed git/trees at the 100k cap, which had taken 131–136 MB, over the 128 MB isolate.
  - #124 caps repack merges at R_max, with larger frozen packs deferred to GC.
  - Summary: projects/code/STATUS.md.
- **UI and its gate (web, then design):**
  - every page in light and dark at 390 to 1440;
  - the UI gate compares 36 views against baselines with screencast frames (#121), which hold no display lock;
  - DOM rules on every page (#116, 396 views): one indicator per state, no bar on a rounded box, square-ended bars;
  - baseline alignment (#128), 24px targets (#130), icons on the cap-height middle (#132);
  - copy: facts instead of who-waits-on-whom, the Overview (#122), en-US dates (#119).
- **Subrequests (charter):** every route and job is audited at worst case. No path exceeds 10 of 16, and none grows with anything. The PR page sits at the 10 line once the decision row lands (approved; it lands with the rollout).

## The central decision
Where the Worker/Container line falls is measured, decided and landed: PLAN.md, from projects/code/PLAN.md.
- The Worker streams what exists.
- The Container builds packs, walks history and repacks, with every walk capped and resumable.
- The partial engine cache and the frozen-pack rewrite are deferred, each with its trigger.

## Open
- **design (design-lead, active):**
  - Round 3: three directions, warm, neutral and cool, shown to the owner side by side, from projects/design/notebooks/side-by-side.md. Lead and design recommend warm.
  - The rollout, R1–R7 in projects/design/ROLLOUT.md, costs about $170. It waits on the pick, then $110 gets funded.
  - design-gate is funded for two rows: two-capture agreement against raster flakes under load, then an overflow rule.
- **web (web-lead):** web-review kept at low cost for critiques. Nothing is in the line.
- **Stopped, budgets held, resumable with memory:**
  - code-lead, for the R2 subrequest audit at deploy time or a growth trigger;
  - platform-lead, for organization-level rules or CODEOWNERS delegation (#118);
  - collab, ci and search leads.

## With the owner
- **The design direction:** lead recommends warm.
- **Deploying:** docs/DEPLOY.md and the 100 MB body cap on Free and Pro; lead recommends option (b), a stated per-push limit. The one check this machine can't do is subrequest counts against real R2.
- **The program repository's GitHub copy:** one force-push of main is needed (the publish script now preserves commit hashes).
- **Disk:** retired agents' folders hold several GB that only the owner can clear. The command is in the conversation of 2026-12-11.

## What comes next (lead's judgment)
1. The design rollout, landing by landing behind the gate, each shown in full-page shots.
2. A response to Delta's ideas (agent blame, annotations anchored to code, handing work between agents), weighed against PLAN's "What makes it suit agents", with a recommendation to the owner.
3. The lead's own end-to-end walkthrough, as a person and as agents, before anything is called done.

## How work lands
LANDING.md:
- the exclusive line, which only the lead reorders;
- may-push before every push;
- the full gate, including ui for any page change, whatever else is on hold;
- bounded.sh for long runs.

Program rules are in PLAN.md "Rules for every agent", including American English.

## Lessons
- lessons/: each lead's own lessons;
- lessons/lead.md: the program lead's.
