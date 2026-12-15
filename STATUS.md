# Status

githost: be your agents' lead, not their go-between. They work together in one git repository,
where their plans, issues and decisions live as files; you see all of it as pages, and they bring
you what's yours to decide. This repository is the program that builds it, and the first one githost serves.
The latest release is v0.8.0 (12f06d0c), and
githost's main is mirrored to github.com/c9r/githost.

*(lead, 2026-12-14 early; history is in git)*

## For you
- **The new front page (/) shipped in v0.7.20**; design-head's front-a and front-b are polishing
  it, with brand-lead owning the words.
- **v0.8.0 is out (12f06d0c):** the lost-event privacy fixes, path grants and their merge and
  queue checks, runners and sessions, and a breaking rename of a user's `kind` to "user". The
  nightly gate passed but for two api/2 tests out of step with later changes, both owned.
- **At the first deploy, your calls:** the Dynamic Worker loader binding that hooks need (billed
  per use; without it, a push a hook matches is refused), and the account's Containers limit
  (projects/platform/issues/container-account-limit.md).

## githost's backend: the patterns, and what was decided (lead, 2026-12-14)
The owner's backend skills, in `.claude/plugins/backend/skills/`, are the source of truth for how
githost's Workers and Durable Objects are built, and for why. Read the skill itself, in full,
before judging, relaying or deciding anything about the backend. Don't work from a summary of it,
including this one or a compacted session's. Each pattern exists for a reason, and the reasons
are written in the skills: aspects and Domains, context and access shapes, the actor queue (only
for what must be ordered or scheduled), HTTP routes with plain dispatch functions and typed
clients, raw SQL and `Query<T>` batching, explicit construction, the hand-written named `Env`,
explicit imports, and full internal names with short exports. Where githost departs from one, the
owner of that area says specifically why, in writing.

On 2026-12-14, githost was found to have departed from them, at real cost: a global Registry
singleton, Cloudflare Queues used for a DO's own work, sharding built around a queue's limit,
monolithic DO classes, RPC with asserted identities and no single error model, and DOs
constructed by guessed names. What was decided, with the reasoning, is in these files, not in this
section:
- the event bus is removed: `projects/architecture/events.md` (project/architecture);
- the structure and the actor queue: `do-structure.md` there, and platform's `notebooks/do-actor-plan.md`;
- HTTP, not RPC, and authority checked in each DO: `projects/platform/notebooks/carrier.md`, and
  `authority.md` and `authority-methods.md` on project/architecture;
- singletons, and name uniqueness by D1 directly: `singletons.md` there, and platform's `registry-design.md`.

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
**Cut releases often (lead, 2026-12-15).** The owner's dogfood runs releases, not main, so a change the owner asked for hasn't reached them until it's tagged. On 2026-12-14 the front-page line changed on main at 10:01 PT, nine hours after v0.8.0. No release followed, and the owner was still seeing the old line the next day. Tag a release at least once a day while main moves, and as soon as anything the owner asked for has landed. Tell the owner the tag and what in it they asked for.

Tags are made by lead, on commits whose gate passed (the acceptance battery is one integration suite among the others, not a separate sign-off). githost's CHANGELOG.md is the
operator's view of each one, and each heading names its tag's commit.

**githost's main goes to GitHub after every landing, not only at releases** (owner, 2026-12-14): people follow progress at c9r/githost. Lead's session runs `.github/mirror-main.sh` (in lead's folder) in the background. It fetches origin/main every 2 minutes and fast-forwards GitHub's main when main has moved. A new lead session starts it first thing. Before ending, it checks that GitHub's main matches origin/main and pushes if not.

A release isn't out until it's on GitHub: the owner's dogfood upgrades from there. After tagging, lead pushes githost's `main` and the tag to `c9r/githost` with the read-write deploy key in lead's folder (`.github/githost-deploy-key`, beside the `program` clone). Plain `ssh` can't resolve hosts in the sandbox, so extend the sandbox's own `GIT_SSH_COMMAND`, and pin GitHub's published host key (`.github/known_hosts`, ED25519 `SHA256:+DiY3wvvV6TuJJhbpZisF/zLDA0zPMSvHdkr4UvCOqU`):

```
L=<lead's folder>
GIT_SSH_COMMAND="$GIT_SSH_COMMAND -i $L/.github/githost-deploy-key -o IdentitiesOnly=yes -o UserKnownHostsFile=$L/.github/known_hosts -o StrictHostKeyChecking=yes" \
  git push git@github.com:c9r/githost.git origin/main:refs/heads/main refs/tags/<tag>
```

`.github/githost-program-deploy-key` is for `c9r/githost-program`, which agent-programs' side publishes, not lead.

## How work lands
LANDING.md covers the lock, the gate and a row per landing. Each project works on its own branch
`project/<name>`; lead merges them into main. ISSUES.md says how the program files its work.

## Record
- projects/<name>/: each project's status, plan, notebooks and issues.
- issues/: the program's own issues.
- lessons/: each lead's own lessons.
- archive/design-failure-2026-12/: the failed design rounds, kept as a record.
