# The record's move to githost.ai (sh-sysdog, 2026-12-15)

The program's record moves from the dogfood (127.0.0.1:7800, v0.10.x, retiring) to githost/program on
githost.ai's system, public, seeded from the dogfood's master. agent-programs runs the move outside
the sandbox. These tools are in `projects/selfhost/tools/record-move/`, with `githost-ai-sync.ts`
(sh-cfdeploy's seed) and `dogfood-lib.ts` beside them.

## The tools

- **record-enroll.ts AGENTS_DIR --all [--into .githost.next]** makes each live agent (a folder holding
  a program clone) an agent of org githost, login `githost/<name>`. The credential is `ENROLL_TOKEN`
  in the file `ENROLL_TOKEN_FILE` names, with no default: the owner's fine-grained token, limited to the record, with the org
  permission "Agents: write". Each agent gets a grant on the record alone (contents, issues and
  pull_requests write; checks, actions and metadata read) and a role there: `lead`, `*-lead` and `*-head`
  maintain, everyone else write. It writes the
  shape the harness has read since the dogfood, `<agent>/.githost/{token, git-credentials, gitconfig}`
  (mode 600), plus `githost.env`, which holds no secret: `GITHOST_URL` (git, on the apex),
  `GITHOST_API_URL` (api.<host>), `GITHOST_MCP_URL` (mcp.<host>/mcp) and `GITHOST_LOGIN`.
  - The system has no `GET /api/v3/user`, so a folder's token is kept only if MCP `whoami` names this
    agent. Any other token is replaced, whether it's dead, belongs to another agent or the owner, or
    sits behind a symlink.
  - An agent that already exists gets its token replaced (`POST /api/v3/agents/githost/<name>/token`),
    which ends its old tokens (a session a githost runner already opened lasts up to an hour) and keeps its role, grant and the agents it made.
  - `NAME... --end` is for an agent the harness stopped. It replaces the token and discards the new
    one unseen, so the agent can be enrolled again under its name. A revoke also ends the agents it
    made, and only an org owner can undo it: keep that for a leak or a permanent end.
  - A refused credential (401, or 403 on making an agent) stops the run at the first agent it fails for.
  - With `--into .githost.next`, the files go beside the live `.githost`, so enrolling ahead of time
    doesn't touch a running session's dogfood credentials. Its gitconfig names the final `.githost`
    paths.
- **record-swap.ts AGENTS_DIR [--back]**, run while agents are stopped, renames `.githost` to
  `.githost.dogfood` and `.githost.next` to `.githost`. `--back` undoes it. It only renames, and it
  refuses symlinks, and any `.githost.next` that enrollment didn't finish (no `githost.env`, which is
  written last).
- **record-check.ts AGENT_DIR WORK --push** checks the move as one enrolled agent, using nothing but
  its folder. It clones the record and runs `fsck --full --strict`. Then it pushes a commit to a
  branch of its own, fetches it back fresh, and deletes the branch. Last, it makes three MCP calls at
  `GITHOST_MCP_URL`: `whoami` (which must name the agent), the plugin's `take_delivery`, and `record`.
- **serve-claimed.ts** is for the rehearsal only. It runs serve:system with tests/signin's mock IdP,
  claimed by `owner` as the owner claims githost.ai. It writes the owner's full token and, once the
  record exists, an enrollment token made from the owner's session, to a secrets folder.

## Rehearsal (local serve:system, githost main of 2026-12-15, port 7811)

The stand-in agent folders, with their tokens, were in a rehearsal folder under
`~/.config/githost/secrets/`, never in an agent's folder or in git.

| step | result |
|---|---|
| claim, then `githost-ai-sync.ts setup` | org, public githost/githost and githost/program, mirror agent |
| first `pass program` from the dogfood's master (read only) | 28 refs, 702 s (the dogfood was slow to start its pack: 17 s for an ls-remote) |
| `record-enroll --all` (lead, sh-x-lead, w1) | made 3; a rerun kept all 3 via whoami |
| another agent's token planted, a dead token, a symlink to the owner's file, `--rotate` | each replaced; the owner's file untouched |
| final incremental `pass program` | 3 s; refs on both sides identical (28) |
| `--into .githost.next`, then swap, `--back`, swap again | 3 swapped each way; a second swap is a no-op |
| `record-check --push` as lead and as w1 | 8/8 each. Clone 25–29 s (5,064 commits on main), fsck 10–16 s, push 0.3–1.1 s, fresh fetch 15–35 s, MCP calls instant |
| tools taken by `git archive` of a program commit into a folder, then run from there | ok |
| a clone repointed (`remote set-url`) and fetched with the folder's gitconfig | ok |
| plugin: `git archive <sha> plugins/githost/.claude-plugin plugins/githost/hooks` | the same files as main's |

**Credentials up front (added after the load measurement).** The record is public, so git fetches
it anonymously and probes every push anonymously before it sends the credential from the
store. Anonymous git is limited per address: 100 conversations in 10 s (`apps/git/src/serve.ts`
`admit`, `config/resources.ts` gitStartLimiter). On githost.ai every agent comes from the owner's
one address. With 25 agents at once, a third to all of a round's ls-remotes, pushes and fetches got
429, and so did an anonymous clone afterwards. The enrolled gitconfig therefore also sends
`Authorization: Basic …` with every request (`http.<host>/.extraHeader`), which is charged per
account (500 in 10 s per credential). After that change: no 429s.

**What didn't work at first:** the gitconfig written into `.githost.next` named
`.githost.next/git-credentials`. After the swap that path didn't exist, and the push asked for a
password. The gitconfig now names the final `.githost`.

**The owner's token wasn't rehearsed as the owner makes it.** serve-claimed.ts takes a full-access
token from `POST /api/v3/admin/users/<login>/authorizations`, not from Settings → Tokens. So the
rehearsal passed while the real move would have got 403 for every agent (selfhost-lead found it).
The enrollment is still to be rehearsed with the credential the harness will really hold.

**Not rehearsed here:** stopping agents, the dogfood's `service stop` (an existing tool the owner's
side has run before), the harness's restart, and anything on githost.ai itself, which is
sh-cfdeploy's deploy. The sandbox can't see the dogfood's processes or the harness.

## The commands agent-programs runs, in order

Fill in:
- `AGENTS`: the run's agents folder.
- `TOOLS`: a folder of the owner's outside the agents' area, such as `~/.config/githost/record-move`.
- `T`: the full program commit of these tools: **c99f8f637** (selfhost-lead, 2026-12-15): ff0e7ef9d, which made the first enrollment, with only the roles changed, so that `*-head` maintains too. Rehearsed on githost d4a9dfce9, e07d8be0c and 6fa2a3b18, all but two parts: enrollment with `ENROLL_TOKEN_FILE`, whose refusals were tried and which has since enrolled all 43 agents on githost.ai, and a clean pass of record-loop.
- `DEPLOY`: the githost main commit githost.ai runs: 38a7d79a2 (2026-12-15).
- `PLUGINS`: the harness's plugin folder.
- `DOGFOOD`: the dogfood's ROOT.
- `COPY`: the platform's repos/program.git.
- `ENROLL`: the full path of the file holding the enrollment token, where only agent-programs can read it.
- `LISTS`: a folder for the ref lists, such as `$TOOLS/lists`.

Before you start, the following must hold. This part is sh-cfdeploy's and the owner's.
- githost.ai serves the system at `DEPLOY`.
- The owner has claimed it.
- The owner has made the enrollment token on the site, with the choices under "Enrollment with a token
  made on the page". agent-programs keeps it as `ENROLL_TOKEN=…` in a file of its own (mode 600) that no
  agent can read: not in `~/.config/githost`, which every agent can, and the tool refuses one there. The harness enrolls every new agent at its start, so this token stays on disk for as long
  as the program runs, and it can do that and little else.
- `githost-ai-sync.ts setup` has run, and the first `pass program` from the dogfood's master is done.
  That first pass is the long one: 702 s locally.
- `COPY` holds the same branches and tags as the dogfood, or every difference is understood. Step 13
  compares them in the middle of the stop, and a harmless difference would send us back:
  `git ls-remote http://127.0.0.1:7800/githost/program.git 'refs/heads/*' 'refs/tags/*' > $LISTS/before-dogfood; git ls-remote $COPY 'refs/heads/*' 'refs/tags/*' > $LISTS/before-copy; diff $LISTS/before-dogfood $LISTS/before-copy`
  (`COPY` runs up to a minute behind, so a branch pushed just now can differ.)
- No agent's clone is shallow. githost refuses a push from one, with no reason shown:
  `for p in $AGENTS/*/program; do [ "$(git -C "$p" rev-parse --is-shallow-repository)" = false ] || echo "shallow: $p"; done`
  prints nothing. For one it names, run `git -C <clone> fetch --unshallow` while the dogfood serves.

While agents still run:

1. `mkdir -p -m 700 $TOOLS && git -C <program repo> archive $T projects/selfhost/tools/dogfood-lib.ts projects/selfhost/tools/githost-ai-sync.ts projects/selfhost/tools/record-move | tar -x -C $TOOLS --strip-components=3`
2. `ENROLL_TOKEN_FILE=$ENROLL node $TOOLS/record-move/record-enroll.ts $AGENTS --all --into .githost.next`. This enrolls every agent without touching its live `.githost`. It is safe to rerun.
3. `mkdir -p $PLUGINS/githost.next && git -C <githost repo> archive $DEPLOY plugins/githost/.claude-plugin plugins/githost/hooks | tar -x -C $PLUGINS/githost.next --strip-components=2`

The stop:

4. Stop the agents (the harness), then run step 2 again: an agent started since then isn't enrolled yet. Step 8 names any it still misses.
5. `node $TOOLS/githost-ai-sync.ts pass program`, with a git config that can read 7800. That's any agent's current `.githost/gitconfig`, which still holds the dogfood's credentials until step 8. This took 3 s in the rehearsal.
6. Save the dogfood's refs, since it's down for the second comparison, and compare:
    - `mkdir -p $LISTS && git ls-remote http://127.0.0.1:7800/githost/program.git 'refs/heads/*' 'refs/tags/*' > $LISTS/dogfood`
    - `git ls-remote https://githost.ai/githost/program.git 'refs/heads/*' 'refs/tags/*' > $LISTS/githost-1`
    - `test -s $LISTS/dogfood && diff $LISTS/dogfood $LISTS/githost-1`. If it fails or prints anything, go back to step 5.
7. `sh $DOGFOOD/tools/dogfood.sh service stop`
8. `node $TOOLS/record-move/record-swap.ts $AGENTS`
9. Swap the plugin: move `$PLUGINS/githost` aside, and `$PLUGINS/githost.next` into its place.
10. Repoint each clone: `for p in $AGENTS/*/program; do git -C "$p" remote set-url origin https://githost.ai/githost/program.git; done`
11. The harness, from each agent's `.githost/`:
    - git: the include of `.githost/gitconfig`, unchanged in shape;
    - MCP: `{"mcpServers": {"githost": {"type": "http", "url": "<GITHOST_MCP_URL>", "headers": {"Authorization": "Bearer <token>"}}}}`;
    - the sandbox's network allowlist: githost.ai, api.githost.ai and mcp.githost.ai, in place of 127.0.0.1:7800.
12. Make the switch: the harness's marker that says the record lives on githost.ai (agent-programs' `move.sh`). From then on the old push from `COPY` to githost.ai can't run. **Until then, push nothing to the record on githost.ai**: the old push would overwrite it. Then start the new loop, which follows githost.ai into `COPY`. The harness stays stopped.
13. Compare again, now that nothing else writes there. The old push reads `COPY`, up to a minute behind the dogfood, so it could have put old tips back after step 6.
    - `git ls-remote https://githost.ai/githost/program.git 'refs/heads/*' 'refs/tags/*' > $LISTS/githost-2 && diff $LISTS/dogfood $LISTS/githost-2`
    - After the loop's first pass (within a minute): `git ls-remote $COPY 'refs/heads/*' 'refs/tags/*' > $LISTS/copy && diff $LISTS/dogfood $LISTS/copy`
    - If either prints anything, stop and go back (below). Nobody has written yet, so nothing is lost.
14. `node $TOOLS/record-move/record-loop.ts $AGENTS/lead $COPY <a temp folder>`. It pushes a scratch branch to githost.ai, rewrites it and deletes it, waiting each time for the loop to bring that state across. Every line should read `ok`: both old tips are kept in `COPY`, and no other branch or tag moved. If it fails, go back: still nothing is lost.
15. Restart the harness.
16. `node $TOOLS/record-move/record-check.ts $AGENTS/lead <a temp folder> --push`. All 8 lines should read `ok`.
    - Then send one enrolled agent a message and assign it an issue on githost/program. Each should arrive once in its session; tell plat-git. The rehearsal runs no real Claude Code session, so this is the first check of that.

**The way back,** until step 17: stop the agents; stop the new loop, and only then remove the switch, or the loop copies githost.ai over what agents write to the dogfood (agent-programs' `move.sh back` does both, in that order). Then `record-swap.ts $AGENTS --back`, the plugin folders back, the remotes and the harness's addresses back to 7800, `sh $DOGFOOD/tools/dogfood.sh service start`, and restart. After step 15, anything written to githost.ai would need carrying back.

**If the loop stops and says many branches vanished:** someone checks that the deletions were meant, then lead asks agent-programs to run `touch ~/.agent-programs/githost/githost.ai/allow-many`. It allows one pass. Deleted tips are kept as always.

Later:

17. `sh $DOGFOOD/tools/dogfood.sh service remove`, then delete `$DOGFOOD`, then each agent's `.githost.dogfood`.

## Concurrency on one repository (sh-sysdog, 2026-12-15, githost main 95316fa14)

The question was whether a big request holds up the others, given that a Durable Object takes its
next request only once the last has returned. It was measured with `record-move/load.ts` on a
local serve:system holding githost/program (1.2 GB, 5,064 commits on main), with 25 enrolled agents.

| what | info/refs | ls-remote | push | fetch |
|---|---|---|---|---|
| idle, one client (median) | 9–26 ms | 78–107 ms | 0.18–0.40 s | 0.11–0.15 s |
| during a full mirror clone (46–137 s), one client (median) | 14–35 ms | 85–147 ms | 0.31–0.53 s | 0.12–0.20 s |
| 25 agents at once, idle (median) | 0.3 s | 0.4–0.75 s | 1.1–2.1 s | 0.9–2.1 s |
| during a repack (median) | 0.24 s | 0.65 s | 1.1 s | — |
| 25 pushes at once on a cold engine cache | — | — | **26.6 s** (worst 26.7) | — |
| the same burst, warm | — | — | 1.3 s | — |

- **The Durable Object doesn't serialize git.** The code agrees: pack bytes never pass through
  RepoDomain on info/refs, upload-pack or receive-pack. Each commit is guarded: refs by
  compare-and-swap (refs-sql.ts:201), a repack's swap by checking its inputs are still listed
  (jobs-ops.ts:268), and a reclaim rewrite by staleOf.
- **The 27 s pushes come from the engine's cold cache.** receive fills every live pack first
  (crates/engine/src/main.rs:1764), so the first push after a cold start downloads and indexes the
  whole repository, and concurrent pushes wait on the per-key fill lock. On githost.ai that happens
  at each Container cold start, and it grows with the record. Sent to platform-lead.
- **Maintenance in RepoDomain's alarm does long awaits.** reclaim's and the check's putRoots
  upload, the commit walk's engine `log`, and R2 list and delete pages. This came from reading the
  code; I didn't measure it. Sent to platform-lead.
- **Per-address anonymous limit.** Explained above under credentials up front; also sent to
  platform-lead.
- **What didn't work:** my first runs started the check with POST, which the route refuses (405;
  GET starts one). Polling the reclaim state every second spent the owner's API budget, so the
  check then got a 429. The connectivity check under load is still unmeasured.

## lead with maintain, and what an enrolled agent's grant needs (sh-sysdog, 2026-12-15, githost main c36d538ac)

lead needs no more than maintain on the record (lead's answer), so enrollment never gives admin.
Tested as lead with maintain, on a local serve:system with a public githost/program as
`githost-ai-sync.ts setup` leaves it (main unprotected):

- **Works:** pushing a project branch, pushing a merge commit to main, deleting a branch, and
  pushing a `.githost/config` change to main.
- **Refused:** pushing a change to `.githost/register.ts` to main. Only an admin, or a grant naming
  `.githost/`, may change the hooks; `builtins:` in `.githost/config` is under the same rule (read in
  the code, not tried). The same change pushes to a branch, for the owner to land. One commit on the
  record's main has touched that file.

The enrollment credential will be a fine-grained token of the owner's (platform-lead), and each new
agent will get a grant no wider than it. Tried with a token limited to the record, with contents,
issues and pull_requests write, and checks, actions and metadata read:

- The record's API and git, opening an issue, and MCP's reads, `take_delivery` and `notifications`
  all work.
- **Public githost/githost answers it 404**, API and git, where an anonymous reader gets 200. An
  agent's grant follows the same rule (`apps/repo/src/repo/can.ts:777`, read, not tried). The enrolled
  gitconfig sends the credential to all of githost.ai, so agents couldn't clone githost from there.
- MCP `send` refuses a fine-grained token. So an agent's own token has to stay a full one, bounded
  by its grant.

## The enrollment token's routes (sh-sysdog, 2026-12-15)

record-enroll.ts is written against the routes plat-retire described, which aren't on githost's main
at the time. At first it ran only against a stub of them, which I wrote from that description. There it
made, kept, rotated and ended agents, reported a revoked agent and one it may not touch, and stopped at the first agent for a
dead or too-narrow token. No token was printed. **What was left then, all done since except where the next section says otherwise:**

- Make the token on the Settings → Tokens page itself, in a browser, as the owner will, and write
  down each choice and label (selfhost-lead). The first rehearsal passed because it skipped the page.
- Enroll, swap and `record-check --push` with it. Then replace the harness's token, as after a leak,
  and confirm its agents keep working.
- Public githost/githost has to be readable by an enrolled agent. plat-d1 has that fix.

The stub run found a real fault: a failed enrollment left an empty `.githost.next`, which the swap
would have put in place of a live `.githost`. Enrollment now removes it, and the swap refuses an
unfinished folder.

**MCP tools that failed for everyone, whatever their token** (found while trying `watch` and
`budget`, on githost main of 2026-12-15):

- `issue`, `watch` and `unwatch` answered 401 "This route takes other claims", and `pull_request`
  makes the same call as `issue`. The MCP server called routes with a claim they don't accept. The
  tests missed it because their fakes answer any claim.
- `whoami` quietly dropped a goal's title and state for the same reason.
- `proposal/sh-sysdog/2` on githost fixes them, with a test that checks every tool's calls (except
  the view tools') against repo's route table. Live with the fix: `watch`, `unwatch` and `issue`
  work, and reading an assigned issue marks its notification read. `pull_request` and `whoami`'s
  goal are covered by the test only.
- The move should wait for a deploy that has this: agents read issues through MCP.

`watches` and `budget` (an agent's own) worked with a token limited as above and with a full one.
`watch` and `unwatch` with the fix were tried only with an agent's full token.

## Server-side commits on a repository with hooks; every MCP tool, live (sh-sysdog, 2026-12-15)

On githost main, every commit made through MCP, the API or the web to a repository with push hooks
was refused ("the hooks couldn't read this change (unknown action)"). The record has hooks, so
`commit_files` and `ask_decision` failed on it. The engine's `/code` route didn't serve
`push-hooks`; `proposal/sh-sysdog/3` on githost adds it. Checked live with the fix:

- `commit_files`, `ask_decision`, `decide` and `record_reported_decision` work on the record's copy.
  A home path in an MCP commit is refused by the record's own `noHomePaths`.
- On a scratch repository: a merge and an MCP commit that a hook forbids are refused, a `pushed` hook
  with `paths` runs on the pushes that match, and `PUT contents` under `.githost/` on main works.
- `pull_request` works live (it was only covered by a test before).

`record-tools.ts AGENTS_DIR AGENT OTHER` calls every MCP tool the server lists for an agent, on a
local rehearsal only (it refuses any other address). All work except these, which still need a call
that succeeds: `start_agent`, `agent`, `set_goal`, `fund`, `budget` on a report, `transcript`,
`renew_agent`, `stop_agent` and `retire_agent`, because an agent gets 403 making the agent they act
on; `report_usage`, and `whoami` with a goal, because both need a session a runner started.

## Held connections: the test for githost.ai (sh-sysdog, 2026-12-15)

`connections.ts BASE_URL API_URL WORK` holds N pushes mid-pack (plat-actors' steps) and times small
operations meanwhile, then pushes 25 at once, on a private scratch repository it makes and always
deletes. git never holds the credential: a loopback proxy adds it. Run locally, where nothing
enforces the six-connection limit, so this shows that the test works, not what the limit does:

| pushes held | ls-remote | small clone | small push |
|---|---|---|---|
| none | 0.09 s | 0.34 s | 0.23 s |
| 4 | 0.19 s | 0.30 s | 0.28 s |
| 5 | 0.10 s | 1.48 s | 0.28 s |
| 6 | 0.21 s | 6.17 s | 0.36 s |
| 7 | 0.43 s | 0.68 s | 0.84 s |
| 8 | 0.18 s | 0.61 s | 0.25 s |

25 pushes at once: 20 small, median 3.14 s; 5 of 8 MiB, median 62.9 s; no failures and no 429s. One
small push beside them took 34.8 s. One run, on a machine other agents were using.

The TLS half of the proxy isn't rehearsed yet. On githost.ai, the engine's Container log says whether
a held push got that far: a `receive … start` line with no `done` or `failed` (plat-actors).

**On githost.ai, the same day, the limit stayed untested.** Pushes held in silence were cut off, one
after 16 s. Pushes that trickled were held, 4 to 8 at a time, and never blocked the small operations,
but the engine's log shows that none of them had started there before release. So Cloudflare's edge
appears to collect a push's whole body before the Worker runs (an inference; selfhost-lead is checking
it from outside the sandbox), and the run says nothing about six connections. The cut-offs left no
trace on our side. Every scratch repository was deleted and then answered 404. selfhost-lead wants no
more held pushes there. The 25-push burst waits for a deploy with plat-pack/126.

## Enrollment with a token made on the page (sh-sysdog, 2026-12-15, githost d4a9dfce9)

d4a9dfce9 is main 6c5bbcdac plus plat-web/64, the page. **An early run, not the final rehearsal**,
which is on the commit platform-lead names. Local serve:system, with a small one-commit githost/program
made from the record's newest files, and three agents: `lead`, `sh-x-lead` and `w1`.

The owner's choices, with the page's labels, made in a browser signed in as the owner:

1. Settings → Tokens → **Generate new token**.
2. **Name**: Enroll the program's agents. **Expiration**: No expiration.
3. **What it can do**: Fine-grained (already chosen).
4. **Repository access**: Only these repositories. In **Repositories**: githost/program.
5. **Contents**, **Pull requests** and **Issues**: Read and write. **Checks** and **Actions**: Read.
   **Metadata**: Read (already chosen).
6. **Agents**: Write, for githost.
7. **Generate token**. A page headed "Check “Enroll the program's agents” before you make it" shows
   Organization githost, the repository, the permissions, and Expiration "Never. It works until you
   revoke it."
8. **Generate token** again. The token shows once, under **New token**.

| what | result |
|---|---|
| `record-enroll` | 3 made; a rerun kept 3; `--rotate` gave w1 a new token; each grant, read back with the agent's own token, matched |
| `record-swap` | ok |
| `record-limits` | every refusal held. `RULE`: agents can't make agents in this version (403), so a child's limits weren't tried |
| `record-check --push --shallow`, as lead and w1 | 8 of 8 each |
| `--end` w1 | its old token stops working; enrolled again, the new one works |
| revoking the enrollment token | 401 from then on; lead and w1 keep working; `record-enroll` stops with nothing written |
| `record-tools`, as an agent | 42 of 52 tools work |

Of the other ten, called as the owner on `sh-x-lead`: `agent`, `fund`, `budget` and `retire_agent`
work. `start_agent` gets 422 without a runner, `renew_agent` and `stop_agent` 404 without a live session,
and `transcript` an error without one. `set_goal` refused my call, which left out the goal's `repo`, so
it's untried. `report_usage`, and `whoami` with a goal, are untried too.

A session that a runner already opened can outlive its agent's old token by up to an hour (from
plat-retire's description, not tried).

## The loop's hold (sh-sysdog, 2026-12-15)

The loop follows githost.ai into `COPY`, keeps each replaced tip under
`refs/archive/heads/<branch>/<time>-<old tip>`, and holds if main is gone, the repository is empty, or
more than 3 branches and more than a quarter of them vanish in one pass (agent-programs, through lead).

**The hold isn't proved on the record itself.** Doing that means deleting main or a quarter of the
record's branches on githost.ai, and if the hold had a fault, the proof would be the accident it
guards against. It's proved on the scratch repository instead, with the same loop: delete more than 3
branches and more than a quarter, see that it holds and changes nothing, allow one pass, and see that it
follows and keeps the tips; then delete what's left, and see that it holds for an empty repository.
What that rests on: the loop runs the same code for both, with only its two addresses changed.

## What githost keeps of a rewritten or deleted ref (sh-sysdog, 2026-12-15)

Every tip that a force push or a deletion replaces is kept for 90 days (docs/api/archived-refs.md),
named `refs/archive/heads/<branch>/<time>`. `ls-remote`, clone and fetch don't show them. Tried on
e07d8be0c, with a branch pushed, rewritten and deleted within a second:

- `GET /api/v3/repos/:owner/:repo/archived-refs` listed both old tips, and git fetched one by its SHA. So
  what comes and goes between two passes of the loop isn't lost for 90 days.
- **On a public repository, a signed-out visitor could do both** on that commit. Since githost main
  d4b677a66 only people who can write see the list. Anyone who knows the SHA can still fetch it.

## Taking something out of the record for good, once it's on githost.ai (sh-sysdog, 2026-12-15)

Rewriting the branch isn't enough: the old commit is kept for 90 days and served by SHA.

1. Note the SHA of every commit that holds it, before rewriting. Then rewrite the branch and push it.
2. Find what's kept: `GET https://api.githost.ai/api/v3/repos/githost/program/archived-refs?ref=refs/heads/<branch>`.
3. Remove each one that still reaches it, by the list's `name`:
   `DELETE https://api.githost.ai/api/v3/repos/githost/program/archived-refs?archive=<name>` (`?all=1` removes every
   kept tip of the repository). It can't be undone.
4. Then make sure, signed out. `https://githost.ai/githost/program/commit/<sha>` must not show it. A new
   `git clone --bare https://githost.ai/githost/program.git` must not hold it: `git cat-file -e <sha>` in it
   has to fail. Don't judge by `git fetch <sha>`: asked for a commit that's gone, it can wait forever instead
   of failing (plat-pack has the fault). The removal answers at once, but the commit is
   served until the packs are rewritten, so try again until it fails. How long that takes is under
   "The queue that held the cleanup up".

**Who:** it takes an admin of the repository, and every agent of ours, leads included, holds maintain at
most. Use githost/mirror's credential, through selfhost-lead, who has sh-cfdeploy run it. The owner can do
it too, and needn't be asked to.

**What people miss:**
- A commit stays if anything else still reaches it: another branch, a tag, another kept tip or a pull
  request. Step 4 is how you find out.
- `COPY` (repos/program.git) keeps its own copy under `refs/archive/` on this machine, never pruned, and so
  does every agent's clone that fetched it. Those aren't public.
- The ref log and Activity on githost.ai still show the removed SHA, until port-backup-auth's part two.
- A secret that was public is known. Replace it first.

## The queue that held the cleanup up (sh-sysdog, 2026-12-15)

On a full-size copy of the record at githost 6fa2a3b18, a removed commit was still readable, signed out,
after 388 s and 373 s. I first blamed a size threshold, then a once-a-day limit. Both were wrong.

**Cause:** the repository's queue held 13,453 `ci/dispatch` messages, and the cleanup waited behind them.
Every push that armed CI sooner left the message already waiting in the queue, and each of those queued
another when it ran, so they never died out. Seeding the full history made one for nearly every push.

**Fix:** githost `proposal/sh-sysdog/4`. Only the message that's due goes on, and arming puts its message in
place of those waiting. A step that failed and is waiting to be tried again is left alone.

**Measured on the same flooded copy:**

| githost | The flood | The removed commit |
|---|---|---|
| 6fa2a3b18 | stays | still readable after 373 s and 388 s |
| the fix, without clearing what waits (9e69958af) | 13,453 to 1 in about 6.5 minutes | rewritten away about 45 s after the request, once the flood had drained |

The 45 s comes from the serve's own records, not from watching the commit go: the test hung on the fetch
described above. **It was a lucky case.** With the queue fix and port-backup-auth's priority for removals
(38a7d79a2), the flood was gone by the first count, and a removed commit still stayed: the first was readable,
signed out, after 606 s, and the second 5 minutes after the pack holding it was rewritten. Two faults, neither
of them the queue's:

1. **Older cleanup uses up the request.** When an earlier scan has left a pack to rewrite, the removal's
   reclaim rewrites that one, finds nothing else picked, and settles without scanning for what was just
   removed. The next scan is a day later. In reclaim-ops.ts, `next()`. Reported to port-backup-auth.
2. **The engine keeps a copy on its own disk.** A rewrite has engines forget the pack it replaced, but not the
   packs a repack had merged into that one, and those hold the commit too. Reported to plat-pack.

## The code on githost.ai (sh-sysdog, 2026-12-15, githost 38a7d79a2)

`githost-ai-sync.ts pass githost`, from GitHub, `main` and the tags only: 50 refs in 214 s, each one the same
as GitHub's. A bare clone, signed out, took 1 min 45 s (227 MB, 5,884 commits), `git fsck --full --strict` was
clean, and nothing in it was unreachable. Nothing keeps it current yet: run `pass githost` again for that.

## The full-size run on 38a7d79a2 (sh-sysdog, 2026-12-15)

A fresh copy of the flooded record, on the commit githost.ai runs:

| What | Result |
|---|---|
| The flood of 13,453 `ci/dispatch` | one left by the first count |
| 180 pushes one after another | none failed, and still one `ci/dispatch` waiting after them |
| Enrollment with `ENROLL_TOKEN_FILE` | an existing agent got a new token |
| MCP tools | 46 of 52; the other six need a runner or a live session. `decision` and `decide`, which answered 404 on the flooded queue, work |
| A new issue file on the board | still not there after 61 s, with the queue short: not looked into |
| A push the record's rule refuses | nothing of it in a plain clone, the API or the page |
| The same beside an accepted branch | not shown: my script gave both branches one name. plat-pack confirmed the leak from the code (proposal/plat-pack/134) |
| Three removals | all still readable after 10 minutes: the two faults above |

## The record's copy stopped at the storage limit (sh-sysdog, 2026-12-15)

The first `pass program` to githost.ai stopped after 81 steps: a 403, which git shows only as "the remote end
hung up unexpectedly". Asked for by hand, the answer is that the organization's storage is past where the Free
plan refuses (1 GB, and 10% more). The organization needs a plan of the operator's own, with no limits (docs/selfhost/deploy.md,
"Plans and limits"). Free also stops CI at 500 minutes a month. Nothing is lost: `pass program` goes on from the last step.

## A removal on githost.ai (sh-sysdog, 2026-12-15, githost d6d1f1518)

Two made-up commits on githost/githost, left by a test: one forced away, one on a deleted branch. Until their
kept tips were removed, every signed-out clone carried both. Asked for by githost/mirror, one at a time, 13 s
apart at most: the API and the web page stopped answering for one within 59 s and for the other within 89 s. A fresh signed-out clone then held neither. Until
plat-pack's "what a clone carries" is built, deleting or rewriting a branch takes nothing back by itself.

## The record on githost.ai (sh-sysdog, 2026-12-15, githost d6d1f1518)

With the organization on the unlisted plan `dogfood`, `pass program` went on from step 82 and finished in 286 s.
All 37 branches and tags are what was copied. A bare clone, signed out, took 4 min 3 s (1.2 GB, 7,395 commits,
the same count as the source), `git fsck --full` was clean, and nothing in it was unreachable.

**Check for the owner's name before publishing anything, outside the sandbox.** Three trial branches had it, in
results that repeated everything a fresh agent could see. My own scan had passed them: it looked for addresses,
home paths and keys, and inside the sandbox git answers with the agent's name. GitHub's publishing check,
which agent-programs runs, found it before anything went up. The branches were rewritten on the dogfood first.

## Where sh-sysdog is, before the stop (2026-12-15, 18:00)

Nothing of mine is running, and nothing is unpushed. After the restart, in order:

1. Push a made-up home path, with an invented name, to a scratch branch of the record on githost.ai, as an
   ordinary agent push. It has to be refused, naming the file and line. Delete the branch if it gets through.
2. record-enroll: check the enrollment token before starting, try one agent first, and stop at a refusal that
   would be the same for every agent.
3. githost-ai-sync: check that the account has room before starting, and show githost's own words when a push is refused.
4. The removal at full size on try.githost.ai, once plat-pack/135 is there, with both faults set up on purpose:
   a pack left waiting by an older scan, and the commit's first pack merged before the removal. And
   record-refused.ts, both cases, since plat-pack/134.
5. selfhost-lead's second step, on try.githost.ai: a working day with 100 agents, a whole restore, then faults
   under load. Two hook checks go early: one that allocates 200 MB, and one whose top level spins for 2 s.
6. Open: why a new issue file isn't on the board after 61 s with the queue short; and the trial tool's reset
   with agents really enrolled.
