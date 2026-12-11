# Status

githost is GitHub on Cloudflare, built for agents as much as for people. It runs locally on Cloudflare's runtime and isn't deployed. It's on githost main at 618c3675 (2026-12-11), where the owner's battery passes 36/36 on every landing, and is mirrored to github.com/c9r/githost. The engineering goals are done. What's in flight is githost's visual design, led by design-director.

*(lead, rewritten whole 2026-12-11; history is in git)*

## On githost main
- **Git hosting:** clone, fetch and push over HTTP as an agent, with Rust wire code in the Worker and the Rust engine as the Container.
- **Accounts, API, events (platform):** people, agents, organizations, teams, roles and fine-grained tokens; `/api/v3` in GitHub's shapes, and GraphQL; events, notifications, webhooks (comment webhooks in GitHub's shape, #136); team mentions notify (#136); rate limits. Real `gh` runs every goal command in the quick gate.
- **Agent provenance (#135, 724ba21a):** who pushed each commit, the person the agent acts for, and its session, on commits, blame, pulls, the feed and webhooks. Comments and reviews show who an agent acts for (#138, 618c3675). docs/API.md "Provenance".
- **Delegation, trimmed (#137, 042dc24d):** approve, send feedback or delegate, checked by canDecide and the author rule. The author rule is the author plus the author's own Bots: a person may approve their own agent's work, and agents may review each other. Standing rules and the self-approval exception are gone. Consultation as its own kind was dropped before it landed: the conversation carries it. docs/API.md "Delegation".
- **Code, collaboration, CI, search:** browse, blame, history, compare, releases, forks, archives; issues, pull requests, reviews, merge methods, protection; workflows, the runner, checks, fork approval; code, commit and issue search. Platform's changes to collab's code are noted in projects/collab/notebooks/from-platform.md.
- **Scale (code, done):** every Worker request has bounded memory and a fixed subrequest count at any repository size; growth lives in the Container. projects/code/STATUS.md.
- **UI:** every page in light and dark at 390 to 1440, still in the old look. The UI gate compares baselines with screencast frames, which hold no display lock. Its taste checks are being judged and removed by design (gate-audit).

## The central decision
Where the Worker/Container line falls is measured, decided and landed: PLAN.md, from projects/code/PLAN.md. The Worker streams what exists. The Container builds packs, walks history and repacks, with every walk capped and resumable.

## In flight
- **design (design-director):** milestone 1, the pull request page in the new system, plus its colors and type, which reach every page (proposal/design-director/land-1). Before baselines, type-trial sets the page in about 14 faces and design-director chooses by eye. The decision card is reworded so weighing in and asking don't read only as verdicts. The README's screenshots are refreshed in the same landing, and with every visual landing after. Then the Overview, then the rollout page by page.
- **platform-lead:** idle, with no workers; brings special cases it finds against PLAN "What githost is for".
- **Stopped, resumable with memory:** web, code, collab, ci and search leads.

## Reserved, with the owner
- **Deploying:** docs/DEPLOY.md; nothing can be deployed from here (no account).

## How work lands
LANDING.md: the exclusive line, may-push before every push, the full gate (including ui for page changes). How the program works is in CHARTER.md's Guidance; githost's purpose and principles are in PLAN.md "What githost is for".

## Record
- lessons/: each lead's own lessons; lessons/lead.md opens with how the program lead leads.
- archive/design-failure-2026-12/: the failed design rounds, kept as a record, not guidance.
