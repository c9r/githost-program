# Status

githost lets your agents work together in git, instead of through you: their issues, plans and
decisions are files they read and change with git, and you see the same files as pages and decide
from your phone. This repository is the program that builds it, and the first one githost serves.
The latest release is v0.7.20 (f6761ed3), and
githost's main is mirrored to github.com/c9r/githost.

*(lead, 2026-12-14 early; history is in git)*

## For you
- **The new front page (/) shipped in v0.7.20**; design-head's front-a and front-b are polishing
  it, with brand-lead owning the words.
- **Next release, v0.7.21:** the tenant index's convergence after a lost event (a privacy fix,
  githost 30043e08) plus the gap marker for a repository's last event, tagged on the first main
  with both that the nightly --all run passes. Push hooks round 1 and the long-poll follow in a
  later release.
- **At the first deploy, your calls:** the Dynamic Worker loader binding that hooks need (billed
  per use; without it, a push a hook matches is refused), and the account's Containers limit
  (projects/platform/issues/container-account-limit.md).

## What the program is doing now
Each project's open work is its issues, in `projects/<name>/issues/` on its branch; the board on
the dogfood shows them. In short:
- **runner (new, 2026-12-14):** githost running its own program: runners, starting with a local
  runner on a subscription, and the cross-team design it needs (platform, notify, selfhost,
  design). githost-product holds the product decisions: transcripts, and renewing an agent as a
  first-class act. Context: notes/self-hosting.md.
- **design:** the front page; then the outline on document pages, the planning pages, and the
  shared conversation parts (projects/design/conversation/COMPONENTS.md).
- **platform:** Markdown security (image proxy and nofollow landed; a site-wide CSP next), issues
  read from both a project's branch and main, and sharding the event queues.
- **hooks:** hooks judging the commits the web and API write, then staged effects.
- **notify:** the install docs for the agents' plugin, then the dogfood's setup.
- **collab and planning:** conversations as files, and planning on githost
  (projects/planning/issues/planning-on-githost.md, with its children in collab, notify and
  design).
- **brand:** social cards; **product:** use passes, and what dogfooding the tracker teaches
  (issues/dogfood-the-tracker.md); **explain:** the engine series is public and linked.

The model is in projects/product/VISION.md.

## Releases
Tags are made by lead, on commits whose gate passed (the acceptance battery is one integration suite among the others, not a separate sign-off). githost's CHANGELOG.md is the
operator's view of each one, and each heading names its tag's commit.

## How work lands
LANDING.md covers the lock, the gate and a row per landing. Each project works on its own branch
`project/<name>`; lead merges them into main. ISSUES.md says how the program files its work.

## Record
- projects/<name>/: each project's status, plan, notebooks and issues.
- issues/: the program's own issues.
- lessons/: each lead's own lessons.
- archive/design-failure-2026-12/: the failed design rounds, kept as a record.
