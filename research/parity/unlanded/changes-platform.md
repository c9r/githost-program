# Changes to answer: platform

260 changes whose lines main has never had, compared on December 18 with everything main has ever held, so rebased, reworked and squashed changes are already out. One line per change, newest first in each area. "Lines new" is how many of the change's lines main has never had. Use this to settle the branches in [platform.md](platform.md); what main has gained since the comparison still has to be checked.

Each change gets one answer: **on main** another way (where), **to land** (who), or **not wanted** (why, on its merits). Changes that share an answer can share its wording.

The comparison listed only the first 40 changes of these branches, so read the rest with `git log`: `platform/agent-containers-1`, `platform/archived-backfill`, `platform/codespaces-3`, `platform/codespaces-4`, `platform/decisions-out`, `platform/docs-from-github`, `platform/parity-10`, `platform/parity-7`, `platform/subscriptions`, `platform/update-branch`, `platform/agent-life-3`, `platform/projects-3`, `platform/webhooks-1`.

What's past the 40th change on those branches was read too. All of it is in `platform/train-1`, on main, or part of work answered here: codespaces, "{person} via {program}", deployments, an agent's goal, and the removal of decisions.

Answers checked against githost main `153455fa84` (2026-12-18) by reading code; nothing was run. The wiki and the agents list were checked against `294efaa9f9`, where they have landed. Where only tests, formatting or re-pointed parity rows changed, the answer is that of the work they belong to.

## apps/web (12)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 18 | `8c4173debc` | wiki: edit a page and start one in the browser | 278 of 323 | `proposal/wiki-pages/2` | **on main** in `cfc98763db` (reading) and `1c2b14b419` (editing) |
| Dec 17 | `e7f0cebcfb` | plugin: every delivered line says when it happened; what waited while nothing listened comes last, as missed | 103 of 123 | `platform/delivery-dates-1` | **to land**: delivery. Every delivered line says when it happened |
| Dec 17 | `0f478901f2` | web: the review form requests a review through requested_reviewers | 82 of 91 | `platform/decisions-out` and 1 more | **on main**: as 70648b66e1: the review form asks someone else through GitHub's review requests |
| Dec 17 | `6cf7d8db69` | web: Standing's leftovers named by what each is | 74 of 1577 | `proposal/status-prose/2` | **on main**: as 153455fa84; Standing's leftovers are in apps/web/src/lib/spend, lib/statuses and their components |
| Dec 17 | `def55cbaef` | rest: a commit's author and committer are GitHub's simple user, with the account's id | 23 of 45 | `platform/agent-containers-1` and 19 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `197d752cf0` | web: the reach line reads an agent mentioned by its full login (@owner/name); api: that mention, and its team's, reach a running agent and wake an asleep one | 38 of 55 | `platform/delivery-assign-1` and 2 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `869dd7c095` | wiki: editing's pages shot and gated; formatting | 59 of 66 | `platform/wiki-1-walk` | **on main** in `cfc98763db` (reading) and `1c2b14b419` (editing) |
| Dec 17 | `f645013ecb` | wiki: an overlapping save reopens the editor on plat-wiki's draft; the suite checks merge and overlap | 22 of 22 | `platform/wiki-1-walk` and 1 more | **on main** in `cfc98763db` (reading) and `1c2b14b419` (editing) |
| Dec 17 | `5a35142ad9` | Deployments: the repository's page, a deployment's newest status on its row, auto_inactive as GitHub does | 186 of 242 | `platform/parity-7` and 2 more | **to land**: parity-land. GitHub's deployments, from `feat/deployments-whole-commit-id` (branches.md 7) |
| Dec 17 | `b0022b054b` | wiki: edit a page and start one in the browser (w7, w8), through plat-wiki's save | 196 of 235 | `platform/wiki-1-walk` and 1 more | **on main** in `cfc98763db` (reading) and `1c2b14b419` (editing) |
| Dec 17 | `7cafd33d73` | Parity: a token's name is required, at most 100 and without "/" (A-82, different); citations re-pointed; the stream's mock note through a program | 23 of 28 | `platform/parity-10` and 2 more | **to land**: parity-land. "{person} via {program}": `performed_via_github_app` and `GET /apps/{slug}` |
| Dec 16 | `475e97fa05` | Draft: what the viewer may see spent on a repository's issues (program #389; not wired, per-agent asks to be replaced by the bulk check) | 39 of 103 | `proposal/prod-budget/21` | **not wanted**: an unwired draft; an issue's sidebar shows what was spent on it (apps/web/src/components/spend/IssueSpent.astro) |

## apps/repo (112)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 18 | `2b37bf8aa3` | wip: the refusal's test and what the guide says of it | 14 of 25 | `feat/mod-start-credential` | **to land**: hooks-lead. Finished as `751fdbcc03` on that branch: a mod starts an agent only where whoever landed it was signed in, was an agent, or used a token with no limits of its own. It lands once it's known which working mods it would stop |
| Dec 18 | `29078c54e5` | wip: a mod's start is refused when the credential it landed with couldn't start an agent | 4 of 5 | `feat/mod-start-credential` | **to land**: hooks-lead. In `751fdbcc03`, as above |
| Dec 18 | `84526c46d0` | hooks: the record says whether a token was limited, and the listing why its hooks couldn't start an agent | 82 of 121 | `hooks/rules-5` and 1 more | **to land**: hooks-lead, being landed now as `a2ed894922` on `hooks/rules-5`. A repository's list of mods says why the credential a mod was landed with couldn't start an agent |
| Dec 18 | `783d9d8589` | Repositories have wikis: <name>.wiki, pages saved by name, merged three ways | 1523 of 1921 | `proposal/wiki-pages/1` and 2 more | **on main** in `b879ab31b9`, the wiki's server half as one change |
| Dec 18 | `4696e6a41b` | projects: views saved whole through the API, and MCP tools for Projects, items and views | 1111 of 1494 | `project-views-api` | **to land**: projects-api. Project views saved whole, and MCP tools for Projects |
| Dec 18 | `0ba3565325` | repo tests name the caller's teams; the parity record points at the moved lines | 70 of 92 | `platform/api-green-5` and 1 more | **to land**: api-green. Goes with its branch |
| Dec 17 | `e6dd447f56` | WIP access-1 tests: the world's agents as their making leaves them; exceptions, lower roles and whom a copied row counts as | 52 of 79 | `platform/access-1` | **to land**: access-set. One set of repository roles per agent; lands once nobody's access is shown to change |
| Dec 17 | `fa30652dc4` | WIP access-1: each agent's role on each repository carried over as main ranks it; a repository's own row decides over 'all of'; copied rows count as their maker | 472 of 566 | `platform/access-1` | **to land**: access-set. One set of repository roles per agent; lands once nobody's access is shown to change |
| Dec 17 | `e69aa9136b` | inbox: an acknowledgment hears what the delivery said, not what was still settling when it was taken | 26 of 39 | `platform/delivery-unsaid-1` | **to land**: delivery. An acknowledgment covers only what the delivery said |
| Dec 17 | `9041e50173` | webhooks: label, milestone and branch_protection_rule, as GitHub sends them | 248 of 323 | `platform/webhooks-1` | **to land**: events-log. In `webhooks-labels-milestones-protection` |
| Dec 17 | `4a32198224` | export: owners_asked is carried, so exports and restores start again and a restore doesn't ask an owner taken off | 3 of 3 | `platform/api-green-5` and 2 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `c321704cd2` | pulls: PUT /pulls/:n/update-branch and gh pr update-branch, the base merged or the head rebased, judged as a push | 435 of 804 | `platform/update-branch-2` | **to land**: api-green. `PUT /pulls/:n/update-branch` and `gh pr update-branch` |
| Dec 17 | `39c4c6cc45` | notify: the hand-back's condition says what absent means | 1 of 1 | `fix-retire-hand-back` and 1 more | **on main** (76dc447f08): retiring again answers the same, REST's events say `handed_from`, and the creator hears what's handed to them |
| Dec 17 | `dac457cbc5` | archived-reviews: a backfill page fits the Tenant's alarm (4 repositories), and a wake queues no second message | 15 of 23 | `platform/archived-backfill` and 2 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `1b0b6ff9db` | Rows: a route or message type with no ceiling fails, unless listed | 917 of 933 | `proposal/row-meter/6` | **to land**: row-meter. With `proposal/row-meter/2`: a ceiling on the rows each route and message may touch |
| Dec 17 | `ea2f6f19e3` | replication: an upgraded object drops the old outbox's queued deliveries, with a test of the upgrade | 72 of 84 | `platform/events-2` | **to land**: events-log. In `one-event-log`: one log and one outbox for events |
| Dec 17 | `03e7fdf78e` | REST: watching a repository is kept, and listed | 445 of 652 | `platform/subscriptions` | **to land**: parity-land. Watching a repository is kept and listed; on main a subscription can only be a mute |
| Dec 17 | `b2502d71ec` | repo: reclaim's reported-not-swapped test holds that state instead of racing the alarm for it | 4 of 4 | `platform/events-2` | **to land**: events-log. In `one-event-log`: one log and one outbox for events |
| Dec 17 | `83d16593f2` | graphql-gh-1: format three files | 14 of 20 | `gh-lists-and-releases` and 3 more | **to land**: graphql-gh. `gh`'s lists, releases, searches and `pr status` over GraphQL |
| Dec 17 | `801cb69774` | GraphQL search, pr status and a pull's standing: one read a list, mergeStateStatus and reviewDecision from the view | 635 of 836 | `gh-pr-status-and-search` and 1 more | **to land**: graphql-gh. `gh`'s lists, releases, searches and `pr status` over GraphQL |
| Dec 17 | `5afad9a975` | api: the mention walk acks without a null check its assertion settled; formatting | 9 of 15 | `platform/codespaces-3` and 3 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `38c75394ab` | notify: a retired agent's work handed on isn't its heir's look | 14 of 25 | `fix-retire-hand-back` and 1 more | **on main** (76dc447f08): retiring again answers the same, REST's events say `handed_from`, and the creator hears what's handed to them |
| Dec 17 | `d0f554a497` | archived-reviews: formatted | 9 of 19 | `platform/archived-backfill` and 2 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `475b239e39` | projects: the Domain's test of values set by name and a view's whole page | 37 of 57 | `platform/projects-3` | **to land**: projects-api. In `project-views-api` |
| Dec 17 | `70c0ac31e7` | projects: a view's page answers the view and its tabs, and an item's values are set by field and option name, so project_view and project_set_item are one Project call | 78 of 99 | `platform/projects-3` | **to land**: projects-api. In `project-views-api` |
| Dec 17 | `12cab6c035` | audit log: agents and teams by name, and what stood in words (#29) | 175 of 253 | `platform/agent-containers-1` and 16 more | **on main**: as 46638905f1: the organization's audit log names agents and teams |
| Dec 17 | `e0d1f4ab78` | RunnerQueue: a machine's idle timeout set as a job is taken, from one rule (0 under Remote Control) (WIP: test queued) | 42 of 53 | `codespaces-rest` and 3 more | **to land**: codespaces. GitHub's Codespaces API over agents' machines |
| Dec 17 | `dc1e155601` | graphql: repositoryOwner.repositories (gh repo list), releases/release/latestRelease (gh release list/view), PullRequest.files, createRepository in an org or an agent's owner's account | 258 of 345 | `gh-lists-and-releases` and 12 more | **to land**: graphql-gh. `gh`'s lists, releases, searches and `pr status` over GraphQL |
| Dec 17 | `d9506caad7` | WIP access-1: tests for the access set (copy at make, cascade by path, all-of with exceptions, path on use); retire takes its rows | 91 of 139 | `platform/access-1` | **to land**: access-set. One set of repository roles per agent; lands once nobody's access is shown to change |
| Dec 17 | `ad5efd4582` | WIP access-1: shut-out kept as the exceptions on all-of, cascading to all-of holders below; page reads 'Kept out' | 62 of 69 | `platform/access-1` | **to land**: access-set. One set of repository roles per agent; lands once nobody's access is shown to change |
| Dec 17 | `2b1b8c9869` | archived-reviews: the Tenant's backfill, readReviews leaves archived repositories out of lists spanning repositories, search keeps them (archived:) | 154 of 241 | `platform/agent-life-3` and 8 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `509eeda3db` | pulls: an approval keeps the reviewer's teams, so a team code owner is met by its member | 17 of 21 | `platform/api-green-3` and 3 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `654e605a34` | projects: the Tenant's standing judges the principal under mcp's claim, so a person's private Projects list for them; the walk holds it | 10 of 12 | `platform/projects-2` | **to land**: projects-api. In `project-views-api` |
| Dec 17 | `d3975e7386` | WIP access-1: all-of routes, make-time copy of the maker's rows (home, then other owners' Tenants), made-copy route | 199 of 290 | `platform/access-1` | **to land**: access-set. One set of repository roles per agent; lands once nobody's access is shown to change |
| Dec 17 | `e7b7e3cff8` | record: a test that gh's two concurrent edits of one issue file both land | 19 of 44 | `platform/agent-containers-1` and 16 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `3d76c4b4e7` | Edits of one issue file run one after another, so gh issue edit's label and assignee both land | 19 of 27 | `platform/issue-edit-race` | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `7ca5643f45` | graphql: labels(query:, orderBy: CREATED_AT\|NAME either way) for gh label list; Repo GET /labels?sort=created&direction= | 110 of 152 | `gh-lists-and-releases` and 12 more | **to land**: graphql-gh. `gh`'s lists, releases, searches and `pr status` over GraphQL |
| Dec 17 | `dbb9b48f97` | record.test: the devcontainer read's rows, 4 at its worst layout (the ref, and each engine call's grant reads the live packs) | 5 of 5 | `agent-container-stand-in` and 12 more | **to land**: codespaces. An agent's start reads its repository's devcontainer.json (`devcontainer-on-start`) |
| Dec 17 | `e67bd1955d` | repo tests: the directory schema imports the wikis migration as 0014 | 1 of 1 | `platform/wiki-1` and 1 more | **on main** in `b879ab31b9`, the wiki's server half as one change |
| Dec 17 | `db8b69e123` | WIP access-1: give stamps path, lowering and removal cascade, path on use, cascade message; typechecks | 36 of 46 | `platform/access-1` | **to land**: access-set. One set of repository roles per agent; lands once nobody's access is shown to change |
| Dec 17 | `68b1a60c31` | archived-reviews (wip): repo/facts carries archived into the Tenant's directory; Repo POST /facts/archived for the backfill | 36 of 48 | `platform/agent-life-3` and 8 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `dcf84f6cb2` | search: user: and org: narrow issue search to an owner's repositories (gh search --owner) | 23 of 28 | `gh-lists-and-releases` and 12 more | **to land**: graphql-gh. `gh`'s lists, releases, searches and `pr status` over GraphQL |
| Dec 17 | `229daeee2a` | WIP access-1: agent rank by own rows and withdrawal marks; cascade SQL and ops | 414 of 529 | `platform/access-1` | **to land**: access-set. One set of repository roles per agent; lands once nobody's access is shown to change |
| Dec 17 | `cee2d33db6` | tenant: ingest's comments say what it does: seqs may skip, resendFrom isn't answered | 6 of 6 | `platform/events-2` | **to land**: events-log. In `one-event-log`: one log and one outbox for events |
| Dec 17 | `40506a2afc` | merge: the code-owner hint names owners as CODEOWNERS writes them, with @ | 4 of 4 | `platform/api-green-3` and 3 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `69449773c1` | ci: a run its concurrency group replaces names the group as it spelled it | 7 of 7 | `platform/agent-containers-1` and 14 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `1add9161c4` | notify: a team mention outranks only being in the thread, so a member who took part hears it as asked and an agent wakes | 22 of 28 | `platform/agent-life-3` and 7 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `62b2019d51` | merge: code owners read the engine's names, which carry no @ | 21 of 23 | `platform/agent-containers-1` and 17 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `29e04bd099` | decisions-out: keep the decisions migrations; drop their tables in new entries (retired-migrations.ts) | 40 of 128 | `platform/decisions-out` | **to land**: decisions-out. Decisions leave the API and database; review requests, assignment and mentions carry the asks |
| Dec 17 | `ea82e6cf06` | fmt: the cherry-picked test and the re-pointed parity rows | 1 of 1 | `platform/agent-containers-1` and 12 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `c11046c199` | replication: carry the old outbox's unsent items into the new stream | 28 of 38 | `platform/events-2` | **to land**: events-log. In `one-event-log`: one log and one outbox for events |
| Dec 17 | `f0a14162c5` | WIP: decisions removal, api/graphql/repo src, forks' partial web and repo-test edits | 118 of 147 | `platform/decisions-out` | **to land**: decisions-out. Decisions leave the API and database; review requests, assignment and mentions carry the asks |
| Dec 17 | `4948ea5eda` | wip: account/run and account/spend facts; session/listed down to placement; listing rows by id | 60 of 90 | `platform/agents-routes-2` | **on main** as this commit |
| Dec 17 | `b97c703f35` | wip: listing row in the owner's Tenant | 433 of 630 | `platform/agents-routes-2` | **on main** as this commit |
| Dec 17 | `62f6b5ad0d` | wake: say what woke it, each author's newest waiting item as a trigger (GitHub's run trigger terms) | 103 of 158 | `platform/delivery-1b` | **to land**: delivery. A wake says what woke it |
| Dec 17 | `62c23e8957` | pulls: code owners on the pull request, and asked to review once per head | 103 of 165 | `platform/agent-containers-1` and 13 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `1d36b05f8a` | queue: a rerun keeps the later time it ran with; pack_work marks arm their message exactly | 48 of 57 | `platform/floor-queue` | **to land**: floor-queue. In `coalesce-actor-queue`: one queued message per kind and payload |
| Dec 17 | `364a19d97f` | WIP: remove the decisions mechanism (in progress) | 112 of 137 | `platform/decisions-out` | **to land**: decisions-out. Decisions leave the API and database; review requests, assignment and mentions carry the asks |
| Dec 17 | `9890d97cdf` | packs: a scan that couldn't clear the marks made while it ran is followed a minute on (WIP, untested) | 4 of 33 | `proposal/pack-upkeep/4` | **on main**: 0990915469 |
| Dec 17 | `81a7971a11` | inbox: a listen writes nothing; the wake judged by what can change it; unacked through a partial index | 155 of 172 | `platform/delivery-1` and 2 more | **to land**: delivery. An idle agent listening for messages writes nothing |
| Dec 17 | `35a8c2581b` | wiki: has_wiki off hides a wiki as on GitHub: the sync carries it, can() answers not found, make refuses, and turning it off tells the wiki before the answer | 35 of 43 | `platform/wiki-1` and 1 more | **on main** in `b879ab31b9`, the wiki's server half as one change |
| Dec 17 | `264bdb5cbe` | wiki: wiki_pages lists a wiki's pages by name; the rows round saves, merges, lists and fetches a wiki; wiki/sync coalesces; no data migration | 88 of 112 | `platform/wiki-1` and 1 more | **on main** in `b879ab31b9`, the wiki's server half as one change |
| Dec 17 | `a2b77d57d6` | queue tests: the rows meter wraps exec with a typed Proxy, no double cast | 10 of 18 | `platform/floor-queue` | **to land**: floor-queue. In `coalesce-actor-queue`: one queued message per kind and payload |
| Dec 17 | `cccae22d9a` | repo: the log is the one outbox; streams coalesce per destination; a 90-day window to R2 | 927 of 1171 | `platform/events-2` | **to land**: events-log. In `one-event-log`: one log and one outbox for events |
| Dec 17 | `389f0a445d` | Rows ceilings: a request's floor includes the alarm move; a job take that leases | 9 of 9 | `proposal/row-meter/6` | **to land**: row-meter. With `proposal/row-meter/2`: a ceiling on the rows each route and message may touch |
| Dec 17 | `2e8968446c` | issues: an issue's comment and sub-issue counts kept on its row, not counted on each read | 98 of 125 | `platform/agent-containers-1` and 17 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `ffb4841be6` | queue: a replaced or brought-forward message takes a new place in line; tests on the new queue | 103 of 132 | `platform/floor-queue` | **to land**: floor-queue. In `coalesce-actor-queue`: one queued message per kind and payload |
| Dec 17 | `c71857e672` | Rows ceilings: each route and queued message the round reaches declares its rows | 409 of 682 | `proposal/row-meter/6` | **to land**: row-meter. With `proposal/row-meter/2`: a ceiling on the rows each route and message may touch |
| Dec 17 | `f978680281` | RunnerQueue: a runner's report that changes nothing writes nothing | 112 of 171 | `platform/agent-containers-1` and 17 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `e642242c4a` | One notification reasons table: github-shapes' REASONS, read by Ready for you, the wake judge, settling, priority, the heir and notify's tells | 95 of 100 | `platform/events-1` and 1 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `09c2af6521` | queue: coalesce by (type, payload), claim in memory, arm from what's known | 621 of 781 | `platform/floor-queue` | **to land**: floor-queue. In `coalesce-actor-queue`: one queued message per kind and payload |
| Dec 17 | `7368ac8726` | floor: the schema checked once per wake, and no schema for an object nobody made | 352 of 447 | `platform/floor-schema` and 1 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `4ce6829c40` | wiki: a save merges three ways with the edit that landed since its base (merge3); overlaps answer a draft | 111 of 142 | `platform/wiki-1` and 2 more | **on main** in `b879ab31b9`, the wiki's server half as one change |
| Dec 17 | `c3e43a0536` | Restore takes an export that names a removed aspect's migrations | 91 of 151 | `proposal/port-backup-auth/removed-aspects` | **on main**, another way: a removed aspect keeps its migrations, ending in one that drops its tables, so restore knows an older export's versions (apps/repo/src/retired-migrations.ts) |
| Dec 17 | `e044b09dea` | inbox: a local host's settle waits as a factor of production's; tests/api at a tenth | 28 of 30 | `platform/agent-life-3` and 13 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `121918f2dc` | wiki: pages by name — wiki-links.ts (githost/wiki's rules), GET /wiki/pages, a save's page found by its name | 250 of 293 | `platform/wiki-1` and 3 more | **on main** in `b879ab31b9`, the wiki's server half as one change |
| Dec 17 | `f852acd41a` | seenBy: a status naming an issue only where the credential reads its issues (rev-auth's must) | 24 of 35 | `proposal/plat-userstatus/1` | **to land**: platform. GitHub's user status, `User.status` and `changeUserStatus` (branches.md 11) |
| Dec 17 | `5095cd07e2` | tenant-domain: the assuming-in-words migration test picks 0006 by version, not as the newest | 4 of 4 | `proposal/plat-userstatus/1` | **to land**: platform. GitHub's user status, `User.status` and `changeUserStatus` (branches.md 11) |
| Dec 17 | `265e8ffdb8` | Projects: the sweep stands on a refused change, and a restore doesn't bring a swept role back; said where it's done | 3 of 3 | `proposal/plat-walkfix/7` | **to land**: projects-api. In `gone-agent-roles`: a retired or revoked agent leaves a Project's collaborators |
| Dec 17 | `2ddaf2a4a3` | Projects: the sweep holds while the change is the list's only read; say so where it's done | 2 of 2 | `proposal/plat-walkfix/7` | **to land**: projects-api. In `gone-agent-roles`: a retired or revoked agent leaves a Project's collaborators |
| Dec 17 | `c88b13fdc2` | Projects: a retired or revoked agent's role is swept (githost#134) | 57 of 98 | `proposal/plat-walkfix/7` | **to land**: projects-api. In `gone-agent-roles`: a retired or revoked agent leaves a Project's collaborators |
| Dec 17 | `f50a19885a` | user status: changeUserStatus's words without an issue key; a public repository's status to anyone | 6 of 6 | `proposal/plat-userstatus/1` | **to land**: platform. GitHub's user status, `User.status` and `changeUserStatus` (branches.md 11) |
| Dec 17 | `cc7293e570` | Assigning starts an agent only on a credential that could start it by hand | 57 of 92 | `platform/delivery-assign-1` and 1 more | **to land**: delivery. Assigning an issue to an agent that isn't running starts it |
| Dec 17 | `68c1bcb525` | User status: GitHub's scope, one judgment with the lists (githost#118, #105) | 259 of 319 | `proposal/plat-userstatus/1` | **to land**: platform. GitHub's user status, `User.status` and `changeUserStatus` (branches.md 11) |
| Dec 17 | `7c54fdc368` | codespaces: a start reads its goal repository's devcontainer.json | 295 of 428 | `agent-container-stand-in` and 13 more | **to land**: codespaces. An agent's start reads its repository's devcontainer.json (`devcontainer-on-start`) |
| Dec 17 | `1a69ed1726` | wiki: the port's interface in wiki.ts, so repo.ts doesn't reach wiki-port's imports; parity rows re-pointed | 40 of 74 | `platform/wiki-1` and 4 more | **on main** in `b879ab31b9`, the wiki's server half as one change |
| Dec 17 | `b6f288284d` | Deployments: GitHub's deployments, deployment statuses and environments | 1199 of 1826 | `proposal/plat-deployments/1` and 1 more | **to land**: parity-land. GitHub's deployments, from `feat/deployments-whole-commit-id` (branches.md 7) |
| Dec 17 | `75806c0e4b` | wiki: a parent narrowed or deleted tells its wiki before it answers; archived travels; a legacy x.wiki is 'taken' | 110 of 164 | `platform/wiki-1` and 4 more | **on main** in `b879ab31b9`, the wiki's server half as one change |
| Dec 17 | `ff18f82500` | A status is GitHub's user status: User.status and changeUserStatus (githost#118) | 509 of 679 | `proposal/plat-userstatus/1` | **to land**: platform. GitHub's user status, `User.status` and `changeUserStatus` (branches.md 11) |
| Dec 17 | `be3b6286a7` | performed_via_github_app: minted id and node_id, empty permissions and events (githost#112) | 100 of 124 | `platform/parity-10` and 1 more | **to land**: parity-land. "{person} via {program}": `performed_via_github_app` and `GET /apps/{slug}` |
| Dec 17 | `6c34854e18` | wiki: a repository's wiki is the repository <name>.wiki, decided as for its parent, made on its first page | 518 of 743 | `platform/wiki-1` and 4 more | **on main** in `b879ab31b9`, the wiki's server half as one change |
| Dec 17 | `6491302cd3` | merge: a refused merge's message says what blocks it | 17 of 18 | `platform/agent-containers-1` and 21 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `46448de641` | The record says when a person acted through a program: "{person} via agent-programs" (githost#112, landing 2) | 120 of 153 | `platform/parity-10` and 1 more | **to land**: parity-land. "{person} via {program}": `performed_via_github_app` and `GET /apps/{slug}` |
| Dec 17 | `b9b1e6fef2` | wiki: the aspect's types and client, the contract the fronts build on | 69 of 92 | `platform/wiki-1` and 4 more | **on main** in `b879ab31b9`, the wiki's server half as one change |
| Dec 17 | `13fc6dd1d8` | A stalled agent is noticed: what's sent to it untaken five minutes while its session runs tells whoever made it | 365 of 526 | `proposal/plat-watch/1` and 1 more | **to land**: agent-life. Building it into how sessions change state, working from `proposal/plat-watch/2` |
| Dec 16 | `a1714af283` | Decisions that bear on a repository show on its issues | 889 of 1273 | `proposal/prod-status/9` | **not wanted**: it listed decisions on the issues they bear on; decision files are gone, and the issue's conversation carries them (removals.md) |
| Dec 16 | `e7ef6e3225` | acceptance grants reach an agent's lists; a merge is one PullRequestEvent closed | 26 of 71 | `ended/githost/port-backup-auth/20261216T174955Z` and 1 more | **on main**: a merge is one `PullRequestEvent` (packages/rest/src/events.ts); the grants half is on main too (branches.md 34) |
| Dec 16 | `95c6d66b97` | repo: a branch's protection reads through its wildcard rule, the merge box shows a bypasser what they bypass, and the code-owner hint names owners | 56 of 94 | `platform/agent-containers-1` and 20 more | **to land**: platform-head. In `platform/train-1` |
| Dec 16 | `e5beeb704c` | ci: a run or job a concurrency group cancels says why, as GitHub does | 34 of 54 | `platform/agent-containers-1` and 20 more | **to land**: platform-head. In `platform/train-1` |
| Dec 16 | `bd374e92f6` | ci: a required_check_source blocker names who reported the check | 73 of 92 | `platform/agent-containers-1` and 23 more | **to land**: platform-head. In `platform/train-1` |
| Dec 16 | `d9d3d07c23` | ci: an artifact's url is the run page's link to it, by the repository's name | 14 of 28 | `platform/agent-containers-1` and 24 more | **to land**: platform-head. In `platform/train-1` |
| Dec 16 | `2cc0fb171b` | WIP act_words: what was said with an act (a goal, a brief, a reason) travels with its audit copy and is kept beside it at the agent's home; the timeline shows it | 184 of 251 | `proposal/prod-status/4` | **not wanted**: an issue comment carries what was said with an act, and the audit log records the act (branches.md 37) |
| Dec 15 | `f07fc68c9a` | issues kept as files start issues and issue_comment workflows and webhooks | 252 of 477 | `proposal/plat-webhooks/issue-files-2` | **on main**: issues kept as files start `issues` and `issue_comment` workflows (docs/using/ci.md) |
| Dec 15 | `c10fb7c950` | ci: a schedule belongs to whoever pushed it, however many pushes wait to be read | 5 of 335 | `proposal/plat-webhooks/workflow-events-1` | **on main**: schedules and issue workflows (docs/using/ci.md, Schedules and issues) |
| Dec 15 | `8699629dcc` | ci: say that issue files don't start issues workflows yet | 3 of 6 | `proposal/plat-webhooks/workflow-events-1` | **on main**: schedules and issue workflows (docs/using/ci.md, Schedules and issues) |
| Dec 15 | `2b17f0ecc1` | wip: schedule, issues and issue_comment fire; workflows can be disabled (11 new tests pass; runner not built) | 6 of 430 | `wip/plat-webhooks/workflow-events-1` | **on main**: schedules and issue workflows (docs/using/ci.md, Schedules and issues) |
| Dec 15 | `18afee4b64` | wip: schedule, issues and issue_comment (not built yet) | 82 of 971 | `wip/plat-webhooks/workflow-events-1` | **on main**: schedules and issue workflows (docs/using/ci.md, Schedules and issues) |
| Dec 15 | `af6f717d0a` | githostd: no session for an agent with a budget where the plugin can't keep it | 38 of 101 | `proposal/back-budget/3` and 1 more | **on main**: a runner without githost's plugin is refused a budgeted agent's job (runner-queue/jobs/jobs-ops.ts) |
| Dec 15 | `23d8c18d00` | mcp: a pull request's assumptions are read where its issue is, and it says when they can't be | 48 of 87 | `proposal/back-status/5` | **not wanted**: statuses have no separate list of assumptions; an agent says it in the status (removals.md) |
| Dec 15 | `a2358a79ee` | mcp, repo: a pull request shows what its agent was assuming | 73 of 212 | `proposal/back-status/5` | **not wanted**: statuses have no separate list of assumptions; an agent says it in the status (removals.md) |
| Dec 15 | `1d30557ee8` | push: an overlap line names who is changing the file and how long ago | 291 of 389 | `proposal/plat-gql/overlap-names-1` and 1 more | **on main**: another way: a push's overlap line names who and how long ago (overlap-ops.ts, `pushLines`) |
| Dec 15 | `d6c5038597` | WIP api: GitHub's org writes, team repos, plan, org agent caps | 14 of 436 | `proposal/port-backup-auth/orgs-v3` | **on main**: apps/api/src/rest/org-v3-ops.ts |

## tests (33)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 18 | `dbd5fb8c49` | The container test starts an agent on a model, then an effort, that doesn't exist | 33 of 42 | `feat/unknown-model` | **to land**: model-choice (runner). Whoever starts an agent chooses its model and effort |
| Dec 17 | `18457ace92` | The container test resumes a conversation on another model and effort | 27 of 33 | `feat/unknown-model` and 2 more | **to land**: model-choice (runner). Whoever starts an agent chooses its model and effort |
| Dec 17 | `4c611f79de` | api: the assignment walk reads the refusal where account notices are listed | 1 of 1 | `platform/delivery-assign-1` | **to land**: delivery. Assigning an issue to an agent that isn't running starts it |
| Dec 17 | `e71077a46d` | parity: repoint the anchors decisions' removal moved | 7 of 16 | `platform/decisions-out` | **to land**: decisions-out. Decisions leave the API and database; review requests, assignment and mentions carry the asks |
| Dec 17 | `cde953334e` | api: the assignment walk reads the sessions answer as the API gives it | 3 of 3 | `platform/delivery-assign-1` | **to land**: delivery. Assigning an issue to an agent that isn't running starts it |
| Dec 17 | `58d92dd2d3` | parity: re-point the rows this branch and main moved (A-24 by hand: the same check, its answer kept) | 39 of 63 | `platform/agent-life-3` and 7 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `56a34dd844` | Rows gate: say how many routes declare rows; format and types | 26 of 31 | `proposal/row-meter/6` | **to land**: row-meter. With `proposal/row-meter/2`: a ceiling on the rows each route and message may touch |
| Dec 17 | `d6920d9541` | rows-actions: each object's rows per action, and its costliest statement with ROWS_DETAIL=1 | 16 of 18 | `platform/projects-2` and 1 more | **to land**: projects-api. In `project-views-api` |
| Dec 17 | `0097cb8bf7` | Rows gate: list the known growth it skips, every run | 65 of 72 | `proposal/row-meter/6` | **to land**: row-meter. With `proposal/row-meter/2`: a ceiling on the rows each route and message may touch |
| Dec 17 | `614f08482e` | Rows gate: findings as data; first uses held; engine routes write their size | 233 of 276 | `proposal/row-meter/6` | **to land**: row-meter. With `proposal/row-meter/2`: a ceiling on the rows each route and message may touch |
| Dec 17 | `ef25ca69b8` | rows: the wiki's three routes and packs/swap, measured on a GitHub machine, with why each grows | 13 of 16 | `platform/wiki-1` and 1 more | **on main** in `b879ab31b9`, the wiki's server half as one change |
| Dec 17 | `a8abf8b0e3` | api: assigning an issue to an agent with no session starts it as the assigner; a stopped one stays stopped and the assigner is told (#8) | 28 of 42 | `platform/delivery-assign-1` | **to land**: delivery. Assigning an issue to an agent that isn't running starts it |
| Dec 17 | `6d11f3e4af` | api: a direct message reaches a running agent's session within 10 s and wakes an asleep one, beside the mentions (MECHANISMS §6) | 11 of 16 | `platform/agent-containers-1` and 18 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `adfc70cf2d` | rows: a deploy in the round (a deployment, its status, a page of them) | 15 of 29 | `platform/parity-7` | **to land**: parity-land. GitHub's deployments, from `feat/deployments-whole-commit-id` (branches.md 7) |
| Dec 17 | `e89d96e678` | rows: an idle listen's hold leaves out a repository's pack upkeep, which no listen reaches | 7 of 7 | `platform/delivery-1` and 1 more | **to land**: delivery. An idle agent listening for messages writes nothing |
| Dec 17 | `9f2338cc7b` | parity: re-point the rows the wiki's has_wiki change moved under; can.ts's outsideOf and repo-ops' name check split across lines | 32 of 92 | `platform/wiki-1` and 1 more | **on main** in `b879ab31b9`, the wiki's server half as one change |
| Dec 17 | `6cb81cb611` | wiki: the overlap check reads the editor's Markdown, with the other save's line kept | 2 of 2 | `platform/wiki-1-walk` | **on main** in `cfc98763db` (reading) and `1c2b14b419` (editing) |
| Dec 17 | `b9c19fe2e8` | tests/api ci: the job's log says whether it ran isolated, rather than that it didn't | 11 of 11 | `platform/agent-containers-1` and 18 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `d41c306fff` | rows: the idle listen's hold counts what the listener's calls reach, not other objects' alarms beside them | 9 of 9 | `platform/delivery-1` and 2 more | **to land**: delivery. An idle agent listening for messages writes nothing |
| Dec 17 | `d84f98695c` | api: the team walk's asleep agent runs on its organization's runner | 2 of 2 | `platform/agent-containers-1` and 18 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `d259cd23ad` | parity: re-point the rows the cherry-picked fixes moved (A-504, G-142, G-294 by hand) | 38 of 60 | `platform/agent-containers-1` and 18 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `d4491bdb1d` | api: an @org/team mention reaches a running member agent's session within 10 s and wakes an asleep one (journey 8) | 39 of 78 | `platform/agent-containers-1` and 17 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `30eb4ed0ef` | rows-actions: ONLY= runs the actions named, DETAIL=1 prints each invocation's rows and costliest statements | 9 of 11 | `platform/agent-life-2` | **not wanted**: it let the rows meter run named actions; `proposal/row-meter/2` does it in one form, and lands |
| Dec 17 | `f88b5bed0e` | rows: regenerated on main merged with the coalescing queue | 34 of 50 | `platform/floor-queue` | **to land**: floor-queue. In `coalesce-actor-queue`: one queued message per kind and payload |
| Dec 17 | `22ed165262` | rows: rows.json on the merged branch | 16 of 38 | `platform/agent-containers-1` and 17 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `94d758b171` | rows: refreshed for the coalescing queue; its growth is gone | 30 of 43 | `platform/floor-queue` | **to land**: floor-queue. In `coalesce-actor-queue`: one queued message per kind and payload |
| Dec 17 | `f3b181ecaa` | rows: rows.json after the per-wake schema check (each Repo/Tenant use about 600 R less, Account 430) | 22 of 32 | `platform/agent-containers-1` and 13 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `2b41e66b01` | backup suites: a failed fetch names its request, its wait and its cause | 28 of 37 | `proposal/port-backup-auth/fetch-says` | **on main** (1c470bc2ed): a failed fetch in the backup suites names its request, its wait and its cause |
| Dec 17 | `915ef40e9b` | Parity: citations re-pointed past landing 2's can() and acting changes | 13 of 46 | `platform/parity-10` and 1 more | **to land**: parity-land. "{person} via {program}": `performed_via_github_app` and `GET /apps/{slug}` |
| Dec 15 | `cb28e76864` | tests/signin: WebKit presses from the keyboard, since its mouse misses on this macOS | 7 of 9 | `wip/plat-webhooks/signin-webkit-1` | **to land**: gate-green, sent to judge. Main's sign-in suite still clicks with the mouse in WebKit, which missed on this macOS |
| Dec 15 | `379bc117f2` | tests/signin: a stalled press says what the page's console said | 5 of 7 | `wip/plat-webhooks/signin-webkit-1` | **to land**: gate-green, sent to judge. Main's sign-in suite still clicks with the mouse in WebKit, which missed on this macOS |
| Dec 15 | `95b3ac23c9` | tests/web: the system's routes for record, contents, events, repos and org members; forks read where they land | 4 of 75 | `proposal/plat-webhooks/web-serve-system-1` | **on main**: tests/web/run.ts |
| Dec 14 | `10956dcba7` | wip: usage check as the runner session's own token; docs | 1 of 47 | `notify/plugin-messages` | **on main**: `send` over MCP takes several recipients, and the plugin reports usage |

## apps/auth (29)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 18 | `e9ced65f67` | The session row's insert names main's new column beside the model's | 3 of 4 | `feat/unknown-model` and 1 more | **to land**: model-choice (runner). Whoever starts an agent chooses its model and effort |
| Dec 18 | `bdb1da13ff` | Whoever may start an agent may choose its model, and an unknown maker isn't named as where it came from | 27 of 32 | `feat/unknown-model` and 1 more | **to land**: model-choice (runner). Whoever starts an agent chooses its model and effort |
| Dec 17 | `0ff2f11354` | Codespaces REST: agents' machines, their state recorded on transitions | 1878 of 2457 | `codespaces-rest` | **to land**: codespaces. GitHub's Codespaces API over agents' machines |
| Dec 17 | `f8270bfe48` | Agents run on the model and effort their starter chooses | 534 of 695 | `feat/unknown-model` and 2 more | **to land**: model-choice (runner). Whoever starts an agent chooses its model and effort |
| Dec 17 | `bdd71dcb5a` | goal: an agent's one goal, kept on the agent: set, claimed, called, with its history (in progress) | 739 of 1017 | `platform/agent-life-3` | **on main** as `48f64cb2e3`: an agent's one goal, kept with its history |
| Dec 17 | `a1303394be` | A stopped agent tells its home why again when its owner asks | 15 of 23 | `platform/agents-routes-2` | **on main** as this commit |
| Dec 17 | `344f4f62b1` | auth: the owner asks agents that never told their listing row to tell it (agents/retell) | 101 of 169 | `agents-retell` and 2 more | **on main** as this commit: agents idle since before the new list tell it their last run and spend |
| Dec 17 | `8873abea21` | wip: keep the Account columns this landing | 2 of 2 | `platform/agents-routes-2` | **on main** as this commit |
| Dec 17 | `4811685834` | wip: auth, api and repo tests for the listing in the Tenant; fmt, lint | 91 of 161 | `platform/agents-routes-2` | **on main** as this commit |
| Dec 17 | `2ccff7128f` | wip: auth test fake answers listing rows | 6 of 8 | `platform/agents-routes-2` | **on main** as this commit |
| Dec 17 | `57d25541ad` | wip: auth reads each agent's state from its home Tenant; Account listing columns dropped; REST reads the Tenant listing | 144 of 211 | `platform/agents-routes-2` | **on main** as this commit |
| Dec 17 | `8ceda48b43` | floor: the schema test's types without a cast, and fmt | 19 of 26 | `platform/floor-schema` and 1 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `d1a4cd1ec2` | Notifications: a failure says its cause plainly and offers its one act | 43 of 155 | `proposal/inbox/2` | **on main**, in a later form: the words and the act for each cause (apps/auth/src/session/ending.ts) and Show all on a long note (apps/web/src/components/NoticeRow.astro) |
| Dec 17 | `a96a1c30a7` | auth: tellAbout's fold as main has it | 3 of 5 | `platform/delivery-assign-1` and 1 more | **to land**: delivery. Assigning an issue to an agent that isn't running starts it |
| Dec 17 | `24c6b05388` | An assignment never lifts a stop: its own refusal, told to the assigner | 14 of 32 | `platform/delivery-assign-1` and 1 more | **to land**: delivery. Assigning an issue to an agent that isn't running starts it |
| Dec 17 | `5ebd415c90` | codespaces: gh codespace ssh and cp's tunnel, relayed to githostd's door | 157 of 230 | `platform/codespaces-3` and 2 more | **to land**: codespaces. In `codespaces-rest` or `codespace-ssh` |
| Dec 17 | `b72d44c6d8` | GET /apps/{slug}, and a random app id on the token (githost#112) | 283 of 393 | `platform/parity-10` and 1 more | **to land**: parity-land. "{person} via {program}": `performed_via_github_app` and `GET /apps/{slug}` |
| Dec 17 | `1656875f9b` | assign-start: lint and format | 10 of 16 | `platform/delivery-assign-1` and 1 more | **to land**: delivery. Assigning an issue to an agent that isn't running starts it |
| Dec 17 | `cbae8fb799` | auth: the assign route's client case and fixture | 18 of 31 | `platform/delivery-assign-1` and 1 more | **to land**: delivery. Assigning an issue to an agent that isn't running starts it |
| Dec 17 | `c2ed542c43` | codespaces REST: auth's client table covers the codespace routes | 8 of 11 | `platform/codespaces-3` and 4 more | **to land**: codespaces. In `codespaces-rest` or `codespace-ssh` |
| Dec 17 | `668350b410` | A session stuck stopping past the stop bound tells whoever made the agent | 82 of 124 | `proposal/plat-watch/2` | **to land**: agent-life. Building it into how sessions change state, working from `proposal/plat-watch/2` |
| Dec 17 | `c49710a8d1` | codespaces REST: GitHub's Codespaces API over agents' machines | 909 of 1229 | `platform/codespaces-4` and 3 more | **to land**: codespaces. In `codespaces-rest` or `codespace-ssh` |
| Dec 17 | `07b6fdd39e` | spend: a goal a repository refuses stays under its goal, told again at the next report | 15 of 26 | `proposal/plat-walkfix/3` | **on main** (3bb439c757): spend on a goal its repository refuses stays under that goal |
| Dec 17 | `a9ec6c21c9` | Assigning starts: 👀 on the issue as the agent, and a draft pull request that links back | 30 of 45 | `platform/delivery-assign-1` and 1 more | **to land**: delivery. Assigning an issue to an agent that isn't running starts it |
| Dec 17 | `59385673a7` | Assigning an issue to an agent that isn't running starts it (program#393 J4) | 346 of 592 | `platform/delivery-assign-1` and 1 more | **to land**: delivery. Assigning an issue to an agent that isn't running starts it |
| Dec 17 | `eb37a806b3` | A token's name has no "/": "githost/lead, for {person}" never reads as an agent's (rev-auth, githost#112) | 8 of 9 | `platform/parity-10` and 2 more | **to land**: parity-land. "{person} via {program}": `performed_via_github_app` and `GET /apps/{slug}` |
| Dec 17 | `f0a09a18a2` | A person's act through a named token says so: "agent-programs, for {person}" (githost#112, landing 1) | 262 of 377 | `platform/parity-10` and 2 more | **to land**: parity-land. "{person} via {program}": `performed_via_github_app` and `GET /apps/{slug}` |
| Dec 15 | `099ebab488` | budget: tell the agent of every raise, which its plugin needs after stopping just under; tests for that and for who paid | 11 of 42 | `proposal/back-budget/23` and 1 more | **on main**: a raise is told to the agent (apps/auth/src/budget/budget-money-ops.ts) |
| Dec 15 | `d47312010e` | wip: kept share, tests, docs | 2 of 199 | `proposal/back-budget/1` | **on main**: in a later form, plugins/githost/hooks/register.ts |

## docs (5)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 17 | `9b3982541c` | docs: Coming from GitHub stops calling missing what main does | 5 of 5 | `platform/docs-from-github` and 1 more | **on main**: docs/start/github.md, and the route table and its test (f9566d6ea6) |
| Dec 17 | `c6a3d9dab0` | tests/api merge queue: a failed group waits for the one ahead of it | 19 of 21 | `platform/agent-life-3` and 12 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `d2857da5f7` | projects: MCP tools docs; MCP Projects actions in rows-actions | 33 of 37 | `platform/projects-2` and 1 more | **to land**: projects-api. In `project-views-api` |
| Dec 15 | `182c850ff5` | wip: docs and parity for schedule, issues and disabled workflows | 22 of 66 | `wip/plat-webhooks/workflow-events-1` | **on main**: schedules and issue workflows (docs/using/ci.md, Schedules and issues) |
| Dec 13 | `22f9f64f99` | docs: githost's plugin for Claude Code (lands with take_delivery) | 10 of 60 | `notify/plugin` | **on main**: docs/using/claude-code-plugin.md |

## scripts (5)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 17 | `7d9df31c30` | Gate: the rows suite runs the gate's own unit tests | 4 of 6 | `proposal/row-meter/6` | **to land**: row-meter. With `proposal/row-meter/2`: a ceiling on the rows each route and message may touch |
| Dec 17 | `fc6a5e2707` | demo: the wiki's story starts from an empty index (rm -f after the orphan checkout) | 1 of 1 | `platform/wiki-1-walk` | **on main** in `cfc98763db` (reading) and `1c2b14b419` (editing) |
| Dec 17 | `3457810386` | wiki: the web suite starts atlas's wiki through save_wiki_page, as an agent does; only the read views shot until editing lands; formatting | 51 of 72 | `platform/wiki-1-walk` | **on main** in `cfc98763db` (reading) and `1c2b14b419` (editing) |
| Dec 17 | `51ea86f6b9` | demo: atlas has a wiki of several pages, a sidebar and a footer, written by people and agents; the wiki's pages are shot and gated | 67 of 81 | `platform/wiki-1-walk` | **on main** in `cfc98763db` (reading) and `1c2b14b419` (editing) |
| Dec 17 | `00bbe778a4` | deploy-record: lint-clean test and query | 6 of 6 | `proposal/plat-deployments/2` | **to land**: parity-land. GitHub's deployments, from `feat/deployments-whole-commit-id` (branches.md 7) |

## apps/gateway (3)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 10 | `552ee4e708` | api: read side of users and orgs at /api/v3: users/:login, users/:login/repos, orgs/:org, orgs/:org/repos, orgs/:org/members, orgs/:org/teams, user/repos; "any" requirement; registry repoPage by owner | 41 of 300 | `platform/api-11` | **on main**: rebuilt under `/api/v3` (apps/api/src/routes.ts) |
| Dec 9 | `220e090092` | api (wip): users, orgs, members, teams, user/org repos, PATCH/DELETE repo, collaborators, permission, repo teams, repo events | 403 of 686 | `platform/api-5` | **on main**: rebuilt under `/api/v3` (apps/api/src/routes.ts) |
| Dec 9 | `cf5e8a88d8` | wip | 10 of 1166 | `platform/accounts2` | **on main**: rebuilt in apps/auth and apps/api |

## apps/api (17)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 18 | `e07502a788` | search: gh's parentheses aren't words; check counts by state count finished runs | 55 of 71 | `gh-pr-status-and-search` | **to land**: graphql-gh. `gh`'s lists, releases, searches and `pr status` over GraphQL |
| Dec 17 | `ebcd42c370` | REST: a pull request moves to another base, shown by a served test | 22 of 24 | `platform/docs-from-github-main` | **on main**: as f9566d6ea6 |
| Dec 17 | `57c010f606` | GraphQL search: variables' defaults are planned, last is a page's size as gh issue list sends it; the merge client back | 22 of 30 | `gh-pr-status-and-search` and 1 more | **to land**: graphql-gh. `gh`'s lists, releases, searches and `pr status` over GraphQL |
| Dec 17 | `dc19015844` | graphql-gh: user:@me is the caller, as gh sends it; gh's new operations in the catalog; lint and format | 65 of 84 | `gh-lists-and-releases` and 3 more | **to land**: graphql-gh. `gh`'s lists, releases, searches and `pr status` over GraphQL |
| Dec 17 | `b168dccc94` | GraphQL labels: a search ignores the order, which gh sends with it; gh repo list's check compares values | 21 of 25 | `gh-lists-and-releases` and 3 more | **to land**: graphql-gh. `gh`'s lists, releases, searches and `pr status` over GraphQL |
| Dec 17 | `aee73b9c5e` | graphql tests: gh repo list, release list/view, pr view --json files, createRepository in an org | 80 of 130 | `gh-lists-and-releases` and 12 more | **to land**: graphql-gh. `gh`'s lists, releases, searches and `pr status` over GraphQL |
| Dec 17 | `aa31168cfe` | search: user:/org: tests (tenant ownerId narrow, rest searchIssues, web parser); route doc | 17 of 19 | `gh-lists-and-releases` and 12 more | **to land**: graphql-gh. `gh`'s lists, releases, searches and `pr status` over GraphQL |
| Dec 17 | `2e3eb55f8c` | projects: a view saved whole through the API; views reordered; REST views listed, read, changed, deleted; Repository.projectsV2 | 366 of 501 | `platform/projects-1` and 2 more | **to land**: projects-api. In `project-views-api` |
| Dec 17 | `d890b2c8ce` | retire: a person isn't an agent (404); retiring again answers the same; handed_from on REST's events; the creator hears of what's handed to it | 39 of 58 | `fix-retire-hand-back` and 1 more | **on main** (76dc447f08): retiring again answers the same, REST's events say `handed_from`, and the creator hears what's handed to them |
| Dec 17 | `0b7c7636b9` | Sessions say what started them in a workflow run's names, not started_because | 45 of 64 | `platform/delivery-assign-1` and 1 more | **to land**: delivery. Assigning an issue to an agent that isn't running starts it |
| Dec 17 | `d0735ab85e` | rest: body_text reads an unholdable character reference as U+FFFD; a preview is a version | 14 of 14 | `platform/agent-containers-1` and 17 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `4522e8380d` | orgs: the audit log refuses as GitHub does: 403 in its words, 401 signed out | 13 of 22 | `platform/agent-containers-1` and 17 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `e704f99947` | codespaces: connection.tunnelProperties and the Dev Tunnels management API | 329 of 423 | `platform/codespaces-3` and 3 more | **to land**: codespaces. In `codespaces-rest` or `codespace-ssh` |
| Dec 17 | `c1f3bf9e80` | Record each selfhost deploy as a deployment; Home's last deploy reads it | 422 of 532 | `proposal/plat-deployments/2` | **to land**: parity-land. GitHub's deployments, from `feat/deployments-whole-commit-id` (branches.md 7) |
| Dec 17 | `c8bb1ac112` | codespaces REST: api's route table covers the codespace routes | 35 of 43 | `platform/codespaces-3` and 4 more | **to land**: codespaces. In `codespaces-rest` or `codespace-ssh` |
| Dec 17 | `fbbb22fb7e` | wiki: api's fake repository carries wikiOf and wikiId; formatting | 3 of 3 | `platform/wiki-1` and 4 more | **on main** in `b879ab31b9`, the wiki's server half as one change |
| Dec 16 | `dc3dd46f6c` | REST: one comment's body as HTML, an issue file's too | 15 of 24 | `platform/agent-containers-1` and 18 more | **to land**: platform-head. In `platform/train-1` |

## crates/githostd (2)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 17 | `4abded8dce` | A walk: a person and a lead choose the model and effort of the agents they start | 180 of 307 | `feat/unknown-model` and 2 more | **to land**: model-choice (runner). Whoever starts an agent chooses its model and effort |
| Dec 17 | `3e234fcd92` | githostd: a tunnel's sshd must own its port; why StrictModes is off; say when ssh gets no secrets | 30 of 41 | `platform/codespaces-4` and 1 more | **to land**: codespaces. In `codespaces-rest` or `codespace-ssh` |

## apps/engine (2)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 17 | `e122af44a2` | engine merge3: a refusal answers the draft too, and where each passage sits in it | 64 of 64 | `platform/wiki-1` and 3 more | **on main** in `b879ab31b9`, the wiki's server half as one change |
| Dec 17 | `f7ef08937e` | engine merge3: a missing blob alone is a 404, a bad id a 400; the contract says client ids go through readable | 15 of 15 | `platform/wiki-1` and 4 more | **on main** in `b879ab31b9`, the wiki's server half as one change |

## crates/engine (1)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 17 | `0fa91aea9a` | engine: merge3, the wiki's three-way text merge of one page by its blobs' ids | 301 of 329 | `platform/wiki-1` and 4 more | **on main** in `b879ab31b9`, the wiki's server half as one change |

## packages/lib (3)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 17 | `9a02648658` | queue tests: the setup file sits with lib's workerd tests; seven citations follow their lines | 13 of 17 | `platform/floor-queue` | **to land**: floor-queue. In `coalesce-actor-queue`: one queued message per kind and payload |
| Dec 17 | `7e040bacb6` | lib: "viaApp" is a known seal key (githost#112) | 1 of 1 | `platform/parity-10` and 1 more | **to land**: parity-land. "{person} via {program}": `performed_via_github_app` and `GET /apps/{slug}` |
| Dec 17 | `4f22d01aa8` | lib: devcontainer.json read as Codespaces reads it, and the machines list | 604 of 687 | `agent-container-stand-in` and 5 more | **to land**: codespaces. An agent's start reads its repository's devcontainer.json (`devcontainer-on-start`) |

## packages/rest (2)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 17 | `09245ed8da` | REST: one comment's body in the media asked for, through withOneBody as an issue's is | 5 of 5 | `platform/agent-containers-1` and 16 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `60d6110e6f` | rest: GitHub's media types: html+json body_html alone, text+json body_text, full+json all three | 127 of 146 | `platform/parity-29` and 1 more | **to land**: platform-head. In `platform/train-1` |

## packages/github-shapes (3)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 17 | `a54740d82b` | protection: a rule read through a branch names that branch in its url, as GitHub's does | 11 of 17 | `platform/agent-life-3` and 7 more | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `9186623627` | github-shapes: account notices are ready for you | 3 of 3 | `platform/events-2` | **to land**: events-log. In `one-event-log`: one log and one outbox for events |
| Dec 17 | `98aee0f87e` | api/2 toward green: "you're next" names no mover; the plugin's send test to anyone may message anyone (#105) | 12 of 12 | `platform/agent-life-3` and 7 more | **to land**: platform-head. In `platform/train-1` |

## apps/mcp (3)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 17 | `c392dafe41` | open_issue takes issues again: several issue files in one commit | 83 of 132 | `platform/open-issues-batch` | **not wanted**: an agent can make several calls in one turn, and `commit_files` puts many issue files in one commit (removals.md) |
| Dec 17 | `1b12052a06` | wip: MCP Projects tools, rows-actions Projects actions | 588 of 807 | `platform/projects-2` and 1 more | **to land**: projects-api. In `project-views-api` |
| Dec 15 | `7794628792` | mcp: a pull request whose issue is in another repository, tested | 17 of 32 | `proposal/back-status/5` | **not wanted**: statuses have no separate list of assumptions; an agent says it in the status (removals.md) |

## plugins (3)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 17 | `2f77147c3f` | plugin test: a line built by hand has no time | 1 of 1 | `platform/delivery-dates-1` | **to land**: delivery. Every delivered line says when it happened |
| Dec 15 | `99bd4e1ad1` | wip: the plugin stops a session at its budget | 28 of 289 | `proposal/back-budget/1` | **on main**: in a later form, plugins/githost/hooks/register.ts |
| Dec 14 | `f656f03390` | githost's plugin: metering, one usage report a turn through report_usage | 6 of 275 | `notify/plugin-messages` | **on main**: `send` over MCP takes several recipients, and the plugin reports usage |

## packages/directory (3)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 17 | `1d28cf1bb5` | directory: the wikis migration is 0014; parity-land's agent-ids-int takes 0013 and lands first | 15 of 22 | `platform/wiki-1` and 1 more | **on main** in `b879ab31b9`, the wiki's server half as one change |
| Dec 17 | `3da65d2df5` | Agents' ids fit GraphQL's Int, so gh issue view works with an agent assignee | 98 of 127 | `platform/agent-ids-int` | **to land**: platform-head. In `platform/train-1` |
| Dec 17 | `df748f12a6` | directory: wikis' claim, rename and move, tested | 29 of 34 | `platform/wiki-1` and 4 more | **on main** in `b879ab31b9`, the wiki's server half as one change |

## apps/astro-check (1)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 17 | `934c691185` | Notifications: a quoted note shows whole, or opens whole in place | 159 of 222 | `proposal/inbox/2` | **on main**, in a later form: the words and the act for each cause (apps/auth/src/session/ending.ts) and Show all on a long note (apps/web/src/components/NoticeRow.astro) |

## Only files main doesn't have (21)

| Day | Commit | Change | Lines new | Branch | Answer |
|---|---|---|---|---|---|
| Dec 18 | `b7a41bc5bf` | The models and efforts a form suggests, with their plain names, in lib | 31 of 37 | `feat/unknown-model` and 1 more | **to land**: model-choice (runner). Whoever starts an agent chooses its model and effort |
| Dec 17 | `694a573ca3` | update-branch test: a path scope as the Tenant answers it | 1 of 3 | `platform/update-branch` and 1 more | **to land**: api-green. `PUT /pulls/:n/update-branch` and `gh pr update-branch` |
| Dec 17 | `5d36a7c24a` | The listing's held row is read without a cast | 1 of 1 | `platform/agents-routes-2` | **on main** as this commit |
| Dec 17 | `356c810524` | walk: the wiki over MCP, git and REST (throwaway) | 94 of 159 | `platform/wiki-1-walk` | **not wanted**: part of a throwaway walk; the wiki itself is on main |
| Dec 17 | `a019d576d4` | wip: Tenant listing test (stream, pages, rows, backfill) | 143 of 262 | `platform/agents-routes-2` | **on main** as this commit |
| Dec 17 | `b35d2abf2b` | wiki: Pages' rows on a phone start at its head's inset; a page not written fills its column | 16 of 16 | `platform/wiki-1-walk` | **on main** in `cfc98763db` (reading) and `1c2b14b419` (editing) |
| Dec 17 | `bb556ac8bd` | queue: the coalesced queue's migration carries what waits over, joined by (type, payload) | 95 of 125 | `platform/floor-queue` | **to land**: floor-queue. In `coalesce-actor-queue`: one queued message per kind and payload |
| Dec 17 | `0de9167bdd` | wiki: keep 0004's data step: githost.ai's repositories were stored with has_wiki off by default, and off now hides the wiki | 5 of 5 | `platform/wiki-1` and 1 more | **on main** in `b879ab31b9`, the wiki's server half as one change |
| Dec 17 | `9f472f05c9` | wiki: names from the Repo object's wiki-links, one copy of the rules | 9 of 13 | `platform/wiki-1-walk` | **on main** in `cfc98763db` (reading) and `1c2b14b419` (editing) |
| Dec 17 | `4ad7c83cac` | wiki: the page index asks the engine's tree by commit, its own param; base64 kept by hand until es2024 has it | 3 of 5 | `platform/wiki-1` and 2 more | **on main** in `b879ab31b9`, the wiki's server half as one change |
| Dec 17 | `d435043f06` | wiki: the overlap notice says only what applies | 2 of 2 | `platform/wiki-1-walk` and 1 more | **on main** in `cfc98763db` (reading) and `1c2b14b419` (editing) |
| Dec 17 | `a8b8148873` | wiki: a page deleted while being edited says so; saving starts it again | 5 of 5 | `platform/wiki-1-walk` and 1 more | **on main** in `cfc98763db` (reading) and `1c2b14b419` (editing) |
| Dec 17 | `b13451032d` | wiki: an unsaved answer with no overlap says the page moved again | 1 of 1 | `platform/wiki-1-walk` and 1 more | **on main** in `cfc98763db` (reading) and `1c2b14b419` (editing) |
| Dec 17 | `bf146adbbb` | wiki: a save names its page (plat-wiki/2), found wherever its file is | 1 of 1 | `platform/wiki-1-walk` and 1 more | **on main** in `cfc98763db` (reading) and `1c2b14b419` (editing) |
| Dec 16 | `c78ba18a41` | Frames: Spent on this in an issue sidebar | 5 of 5 | `ended/githost/prod-budget/20261217T040455Z` | **not wanted**: pictures for a review; the sidebar they showed is on main (components/spend/IssueSpent.astro) |
| Dec 16 | `8b7450f208` | Frames for githost#55 (throwaway branch) | 7 of 7 | `ended/githost/prod-budget/20261217T040455Z` | **not wanted**: pictures for a review; the sidebar they showed is on main (components/spend/IssueSpent.astro) |
| Dec 15 | `7085ad8346` | look: back-page's frames for the shared turn (this branch only) | 81 of 89 | `ended/githost/back-word/20261216T175008Z` and 1 more | **not wanted**: pictures for a review that's over; the pages have been rebuilt since |
| Dec 14 | `fb24dc4edd` | MCP send: a message to up to five in your tree, one route each | 3 of 78 | `notify/plugin-messages` | **on main**: `send` over MCP takes several recipients, and the plugin reports usage |
| Dec 10 | `5b8babc6ed` | tests and ui-shots remove what they write: serve's state, wrangler's persisted DO/R2 storage, seed trees | 15 of 30 | `platform/leaks` | **on main**: the suites remove what they write (tests/web/run.ts, scripts/ui-shots.ts) |
| Dec 9 | `b7f0d30d9c` | tests: pull requests on an owner/name repo (mergeability, files, commits, merge) over /api/v3 | 27 of 28 | `platform/accounts5` | **not wanted**: a fix and a test for the old gateway, which is gone; the new backend names repositories by id |
| Dec 9 | `0228353c79` | collab: pull request engine calls name the repository by its storage key (r<id>) | 2 of 6 | `platform/accounts5` | **not wanted**: a fix and a test for the old gateway, which is gone; the new backend names repositories by id |
