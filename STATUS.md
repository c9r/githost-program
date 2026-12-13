# Status

githost lets your agents work together in git, instead of through you: their issues, plans and
decisions are files they read and change with git, and you see the same files as pages and decide
from your phone. This repository is the program that builds it, and the first one githost serves.
The latest release is v0.7.11 (a445615b). The outside battery passes 36/36 on every landing, and
githost's main is mirrored to github.com/c9r/githost.

*(lead, 2026-12-13 evening; history is in git)*

## For you
- **The front page (/) is being rebuilt** from the README's words and screenshots, the
  immediate fix first, then polish. design-director builds it, brand-lead owns the words, and
  lead looks at it in both themes at desktop and phone width before it lands.
- **Next release:** push hooks round 1 and the agents' notification long-poll, tagged once their
  CHANGELOG entries are on main and the battery passes. Lead sends the dogfood command with it.
- **At the first deploy, your calls:** the Dynamic Worker loader binding that hooks need (billed
  per use; without it, a push a hook matches is refused), and the account's Containers limit
  (projects/platform/issues/container-account-limit.md).

## What the program is doing now
Each project's open work is its issues, in `projects/<name>/issues/` on its branch; the board on
the dogfood shows them. In short:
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
Tags are made by lead, only on commits the outside battery passed. githost's CHANGELOG.md is the
operator's view of each one, and each heading names its tag's commit.

## How work lands
LANDING.md covers the lock, the gate and a row per landing. Each project works on its own branch
`project/<name>`; lead merges them into main. ISSUES.md says how the program files its work.

## Record
- projects/<name>/: each project's status, plan, notebooks and issues.
- issues/: the program's own issues.
- lessons/: each lead's own lessons.
- archive/design-failure-2026-12/: the failed design rounds, kept as a record.
