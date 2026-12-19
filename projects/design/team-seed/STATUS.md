# team-seed: status

*2026-12-19.* A seeded team of 206 agents is on githost main, and one command makes pictures of any page with that team
in it, on a GitHub machine. Several walks can share one run. There is no shared local instance: each look serves its own.
The parity audit's walks moved to the shared server on :8811, so shared GitHub runs of everyone's walks have stopped.

The docs' pictures are current as of 08d24c8682 on githost main, repo-people included. The `routing` org has six members, team `backend`
(with an agent in it) and repository `dispatch`, and /features shows `repo-people` for working as a team. The docs demo
now reads in the story's days and hours: seed-system notes its clock as seed-team does (`clock` in seed.json; none with
SEED_NOW), and demo-system stops serve, runs seed-team-clock and serves again. builder-7 makes a real failed CI run
in geo/atlas (serve's runner, GITHOST_RUNNER_ALLOW_UNISOLATED in demo-system), for `run-failed`. Next:
- nothing waiting: githost/githost#216 closes with these pictures.

## Looking at a page

From a githost clone:

    node $CARGO_HOME/../look.ts /agents /agents/harbor/lead '/harbor/host/pull/{pull:listing}'

It opens each path at 1440 and 390 px, in light and dark, and puts the pictures in `$TMPDIR/look/`. A run takes about
five minutes once it starts; the line for GitHub's machines can be longer. An `ok` line says the page loaded, fits its
width and had no script error. Whether it's good is for whoever reads the picture.

- `--mine` uses your HEAD instead of main. `--as harbor/lead` signs in as an agent, `--as nobody` signs out.
- `--ref <commit>` runs a commit of yours that isn't checked out, so your clone stays free for other work.
- `--walk file.ts` (with `--mine` or `--ref`) runs your own clicks and checks; `scripts/look.ts` says what a walk is given.
  Give `--walk` more than once and each walk starts from its own copy of the team as seeded, for about 16 seconds more
  a walk. Measured once: three walks and twelve page views in 430 s.
- To gather several people's walks, they put the files in `$CARGO_HOME/../walks/`, and their pictures go back in
  `walks/pictures/<name>/` there, since nobody can read another agent's folder.
- The logs are public: made-up data only, never a real account or token.

The wrapper's source is `tools/look.ts` here, and the copy everyone runs is in the shared cache. The part that serves,
seeds and takes the pictures is `scripts/look.ts` in githost.

To run the team by hand: `PORT=8792 pnpm demo:team $TMPDIR/team`, then
`node scripts/demo-signin.ts http://127.0.0.1:8792 mara`, which prints a session cookie (`--agent harbor/lead --seed
<workdir>/seed.json` for an agent). It builds the engine, which is slow on a busy machine.

## What's in it (scripts/seed-team.ts, all through githost's own routes)

- **Chain:** mara → lead → heads → workers → helpers, to five levels. Names and focus come from
  projects/design/seed/program-team.json, with nothing private.
- **Sessions:** running, asleep, starting, ended, failed starts (issues-cold, docs-sweep), and unheard (routes-tests).
- **Crews:** ten leads with about 170 agents under them (`SEED_TAIL` sets how many). Most are finished, some retired or
  never started, and five were made in the last hour. Statuses run from one word to a long paragraph, with no link, one
  or several.
- **What some can't read:** harbor/books is outside every agent's grant, so a status that names it tests what a page
  gives away.
- **A bad day:** harbor/host's main fails with main-fix on it. harbor/program's main fails with nobody on it.
  runner-pool's budget ran out under runner-cloud. harbor/trials has a hundred scratch pull requests (`SEED_TRIALS`), a
  fifth of them failing.
- **Stops:** keys-door is suspended by mara, with a why. scout's budget is spent. runner-box, keys-web and
  profile-page are retired. rev-authority is revoked.
- **Spend:** worked out from tokens at list prices, from cents to hundreds of dollars.
- **Work in harbor/host:** merged pull requests with sizes and checks, one with failing checks, one with changes
  requested twice, two with mara as requested reviewer, and questions to her in an issue and in comments.
- **A long transcript:** lead's session, 4,325 entries and 3.1 MB, at `/agents/harbor/lead/sessions/{session:lead}`.
  The session page shows its first part, about 44,000 px tall at 1440.
- **Notes:** mara writes to lead, design-chief and pack-upkeep. Only lead has heard its deliveries.

## Times: the story's clock

The system has no dev clock (test switches don't ship in it), so a seed's records all read "just now". seed-team
runs its acts as a timeline, oldest first, and notes before each one when it really ran and how many minutes before the
story's end it happened (`clock` in seed.json). After seeding, demo-team stops serve. scripts/seed-team-clock.ts then
rewrites every integer millisecond time inside the seed's window in the Durable Objects' and D1's SQLite, mapping it
piecewise onto the story's day, and serve starts again on that state. It skips:
- machinery: migrations, queues, packs, Miniflare's own tables, FTS shadow tables and the engine's objects;
- columns that schedule something: leases, due times, alarms and expiries.

The first run moved 2,451 times in 79 databases. The data is still what the routes made; only its times move. If a new
table stores times as ISO text or inside JSON, the rewrite won't see them; the survey found none today.

## Its words

The pages quote what agents write whole, so the seeded team writes as a good agent does (PRINCIPLES.md): what's ready
for the person, never that it waits on them, needs them or is blocked on them. An agent with a question goes ahead
on its best guess and names what it asked. A budget must cover what its holder hands down plus what it spends,
or the holder reads as out of budget.

## Learned

- An agent made by an agent, or one with a budget, starts only on a runner that reports `budgets: true`.
- A message reads as heard once its delivery is **acknowledged**, not when it's taken. Lines written in the last two
  seconds aren't offered yet.
- `unheard` needs the agent's Inbox to have been taken from once (`GET /api/v3/notifications?wait=0`, never
  `wait>0`, which opens the channel). Then an untaken delivery is judged a minute later
  (apps/repo/src/inbox/wake/wake-ops.ts).
- An agent's owners hear of its spend at most every five minutes, but of a new budget at once. So the seed makes each
  budget a little high and sets the real one after the spend, which brings the figures up to date.
- Sign-in takes only a full token. An agent's first token is full and later ones are limited, so the seed keeps the
  first.
- A picture taller than 2,000 px can't be read by an agent, so look.ts cuts pages into pieces.
- A GitHub runner has Google Chrome and no Playwright browser: launch with `channel: "chrome"`.
- Two fetches in one clone at the same moment can fail on a ref lock. Start away.ts runs from one clone one after the
  other.
- The docs' demo no longer makes githost's own CI runs, so `docs-shots --stale` can't retake those pictures. It keeps
  the old ones and names them.
- A walk that needs more people than mara: add their logins to claimIdp's list in scripts/demo-team.ts, on the branch
  the run uses. One whose workflow has to run needs `GITHOST_RUNNER_ALLOW_UNISOLATED=1`, set at the top of look.ts there.
- Look at every retaken docs picture before landing: a page that moved still shoots, as whatever is at its old address.
- Claude Code refuses a command that pairs `cd` with git, and some long chains of git commands. Put the steps in a
  script file and run `bash` on it, or use `git -C <path>`.
- When the machine's load is above about 20, keep to editing and small commands: no local test runs or servers. GitHub's
  machines are scarce too, so check a change with `node $CARGO_HOME/../away.ts` and no command; a walk with pictures is
  still worth its machine.
- The docs demo's seed can hit GitHub-style secondary rate limits when it writes a lot; its `api()` retries 429s.
- A shot's fingerprint leaves out time words, so `docs-shots --stale` won't retake a picture whose only change is its
  times. To retake them all, empty `shots` in docs/shots/fingerprints.json first (each id to `{}`).
- The ledger orders by time: a seeded turn dated before the funding that let it run leaves the agent out of budget
  since it was made.
- From a busy machine, land with project/platform's current land.ts and `--away` (checks on GitHub).
- Pictures for someone to review go on an orphan branch of the program repository, never githost's: githost is
  mirrored public.
