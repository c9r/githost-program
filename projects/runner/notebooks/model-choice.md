# Choosing an agent's model and effort

model-choice, begun 2026-12-17. The requirement is projects/product/requirements.md §1-2 and
access.md 4; the design is MECHANISMS.md §2-3; what led to both is product's notebooks/models.md.

**Why.** Whoever starts an agent knows the work. Some of it needs hard thinking, and some is simple
enough for a cheaper model, which stretches a budget. On githost main at e84288eca4 every agent in a
container ran on one model at medium, fixed in githostd's config, and nothing in a start, the MCP
schema or a runner's job carried either.

## Where it stands

Choosing is on githost main at 56124b5c6b (2026-12-18). The walk, strict Clippy and githostd's suite passed
together at 1594dbb361 (run 50438317146), and nothing merged from main after that touched githostd or the
crates it uses. On githost.ai it needs the new agent image, and no person or lead has used it there yet.

Landing took six pushes, because main moved during every check. What worked was finishing the slow checks,
then fetching, merging, checking only parity and pushing in one command, and type-checking what landed.

After it, in order: `offered-models` (the models and levels a form offers, in lib),
`fix/container-start-id` (container-test.md), the `account/model` fact with one function that
`POST /session/retell` can call (agents-routes), reporting the model and effort that ran (below), and the
cap on `feat/model-limit`.
The New agent form is settings-pages' (`choose-model-form`), and the
agent page's line is agent-page's.

## The walk

tests/system/walk-model.ts serves githost, runs githostd with a stand-in for Claude Code that writes down
what it was given, and starts agents as a person and as a lead from its own session. It passes in full at 1594dbb361:

| Agent | Who chose | Ran on |
|---|---|---|
| the first | nobody | Opus 5.5 at medium, the default |
| the lead | the person | at high |
| `follows` | nobody | Opus 5.5 at high, its maker's |
| `cheaper` | the lead | Sonnet 5.5 at medium |
| `scout` | its role file | Haiku 5.5 at low |

The harness was given the same each time. Choosing again starts nothing and leaves the live session as it
is; the next renew takes it. A stop and start on another model resumed the same conversation. A word that
reads as a flag is a 422 saying so; a role file's bad effort ended the session, naming the file and word.

The walk's check that the maker is told looked in `/api/v3/notifications`, which is GitHub's list and
holds only threads with a repository. Ones without are in `/api/v3/user/notices`.

Rows at the agent's Account in that walk:

| Use | Uses | Read, mean | Read, most | Written, mean | Written, most |
|---|--:|--:|--:|--:|--:|
| `POST /session` | 8 | 695 | 704 | 25 | 33 |
| message `session/prepare` | 8 | 18 | 52 | 4 | 13 |
| `PUT /session/model` | 1 | 502 | 502 | 17 | 17 |
| `GET /session/list` | 23 | 357 | 365 | 0 | 1 |
| `GET /session/runs-on` | 1 | 351 | 351 | 0 | 0 |

About 350 of each request is the floor every Account request pays (platform's notebooks/rows.md); a
queued message skips it. I didn't measure `POST /session` on main beside it, so what choosing adds to a
start isn't shown here, and I didn't break down the 150 or so `PUT /session/model` reads above the floor.

## What was decided, and why

- **The harness's own words, as open strings.** githost checks only that a word can't be read as a
  flag (it becomes a command-line argument). A list of models here would be wrong the day a new one
  ships, and couldn't hold another harness's levels. The cost: a misspelled model is accepted, and
  fails in the harness.
- **The choice and the run are kept apart.** `ModelChoice` at the agent's Account holds only what
  somebody chose, null where nobody did. Each session records what it got and where each part came from
  (`chosen`, `role`, `creator`, `default`). With one resolved value, an agent that inherited would look
  as if someone had chosen for it, and an edit to its role's file would never reach it.
- **The order:** chosen, else `model` and `effort` in the role file's front matter, else what the agent
  that made it runs on, else one githost default.
- **"The starter's own" is read as its maker's.** Whoever restarts, renews or wakes an agent changes
  nothing about what it runs on. Two things follow. An agent nobody chose for follows its maker at its
  next start, if the maker's model changed. And a person who starts their agent's agent gets that
  agent's maker's model, not a default.
- **No default for leads.** How hard a lead should think is a program's choice, and it has somewhere to
  say so once: its role files.
- **The last resort is `claude-opus-5-5` at `medium`.** One has to be named, because Claude Code's own
  pick depends on how it's paid for (models.md), so an agent could change model because its key did.
  Medium is what Claude Code picks left alone, so the cost surprises nobody.
- **Filled in as the start is prepared, not as it's asked.** `session/prepare` already reads the role's
  file from the agent's queue, because a program's engine can take minutes to answer. So the file costs
  no extra read, and `POST /session` makes no more calls than before. The maker's Account is asked once
  (`GET /session/runs-on`), only when something is still missing.
- **So a role file's mistake fails the start rather than refusing it.** A start's own bad word is a 422
  in its answer. A role file's ends the session `failed`, naming the file and the word, as a role that
  isn't there does.
- **Every job names both**, in `agent`, because a container is a new githostd at each wake and knows
  only what its job says.

## What changes for people

- An agent on a person's own computer now starts on what githost chose, the default included. Before, it
  took Claude Code's own setting there.
- A role file's front matter is no longer part of the guide its agents read.

**The migration is an aspect of its own,** `model-choice/1`, listed after `session`. As session/14 it clashed
with two other branches, and a number free on main can still be recorded on githost.ai from a deploy that
was rolled back (floor-schema, live-ops). An Account that skipped it would fail on every start.

## With the real Claude Code

From the container test with choosing, the container fix and `feat/unknown-model` together (run
50412994796, with a stand-in for the API):

- A conversation resumed on another model and effort goes on with those, and so does its next wake.
- **A model that doesn't exist** ends its first turn, and the session sleeps saying "its last turn
  failed: There's an issue with the selected model (claude-opus-55). It may not exist or you may not have
  access to it. Run /model to pick a different model." It names the model, but its advice is for a
  terminal, so the agent's page should say what to do there (runner-lead).
- **An effort that doesn't exist** (`hihg`) runs at medium, and nothing says so, while githost shows
  `hihg`. That's the quiet fallback this design rules out, and it's a change of its own after choosing.

**What to do about effort: record what ran, and don't check names.** From Claude Code's docs
(code.claude.com/docs/en, model-config, hooks and statusline, read 2026-12-18 through a summary):

- A real level that a model lacks also falls back, to the highest one it has at or below it (`xhigh` runs
  as `high` on Opus 4.6). So checking names would miss half of this.
- They give no machine-readable list of levels, so refusing would need a list kept in githost, which would
  go stale and refuse a level that works.
- Hooks with a tool or a turn's end (`PreToolUse`, `PostToolUse`, `Stop`) are given `effort.level`, and the
  docs say it's the level that ran when the model lacks the one asked for. githost's plugin already has
  hooks, so it can report it, and githost can show it wherever it differs from what was chosen.

**Probed** with Claude Code 2.1.348 in githostd's image and the stand-in API (run 50416412641):

| Asked | Sent to the API | `effort.level` in hooks |
|---|---|---|
| Opus 5.5, `xhigh` | `xhigh` | `xhigh` |
| Opus 5.5, `hihg` | `medium` | `medium` |
| Opus 4.6, `xhigh` | `high` | `high` |
| Haiku 4.5, `high` | none | absent |

- `effort.level` is what ran, for a name that doesn't exist too. `SessionStart` and `UserPromptSubmit`
  don't carry it; `PreToolUse`, `PostToolUse` and `Stop` do.
- For `hihg`, Claude Code also warns on stderr, naming the valid values. For a level the model lacks it
  says nothing.
- The conversation file has all of it: each `api-request` line has the model and effort sent, and each
  `assistant` line has `requestedModel` beside `message.model`, the model that answered. With a reply from
  Sonnet 5.5 to a request for Opus 5.5, only `message.model` showed it; the hooks named Opus.
- githostd already reads that file when a turn ends, so it can report both, with no change to the plugin.
  The file's format isn't documented, though, and the hooks' is.

**Background sessions have the same lines** (the container test printing them under githostd, run
50417618643), and they say which to read:

- A request of the main conversation has `querySource: repl_main_thread`. Every request in these files did,
  so Claude Code's own small calls, such as its state summary, aren't in them. No subagent ran here, so
  what one's lines look like isn't checked.
- A resumed conversation's file starts with the old answers copied in, without their requests. So an answer
  counts only when the request its `requestRef` names is in the same file. Reading the last answer alone
  would report the model from before the change.
- What Claude Code writes itself is an answer from `<synthetic>`, with no `requestRef`: skipped.

Held to, when it's built (runner-lead):

- Reported only when it changes, and read from the main conversation's own turns: Claude Code's own small
  calls and its subagents can use other models, and neither means the agent changed.
- Where the file doesn't say, githost shows only what was chosen. "This model has no effort setting" (a
  request with no effort in it) must not read the same as "we couldn't tell" (no request line).

## For the cap (#236): the plan, 2026-12-19

**Fields of the grant, not a value of its own.** product's models.md puts the limit in the grant, beside
"May start other agents", and the grant already does what the limit needs:

- It's at the agent's own Account (`AgentGrant`). A person's choice for it (`chosen`) is the bound, and
  when that changes it's pushed down to every agent below, `RECHAIN_PAGE` (8) a step from the agent's
  queue (`TreeOps.queueNarrow` and `narrow`). So "nobody here uses Fable", said once, holds all the way
  down, with nothing new to cascade.
- What an agent makes is held within its person's choice (`TreeOps.startMaking`, lib's `excessOf`), and
  an agent may narrow a grant but never widen one.

So lib's grant gets two fields, `models` (names, null for any) and `effort` (the most, null for any).
`excessOf` and `withinGrant` learn them (narrowing a list intersects it, and an effort takes the lower).
Wire: `models` and `max_effort` beside the grant's other fields in REST and MCP.

**Checked where it was decided, at the start, and only for what the holder gives:**

- The starter's grant is already read at every start by an agent (`requireStartsAgents`, 1 call), so a
  model or effort named in the start and outside it is a 422 naming what's allowed, at no new cost.
- What nobody named is filled in as the start is prepared (role file, then maker). So the starter's
  limit is kept on the session at the start, and a filled-in value outside it ends the start `failed`
  with the same sentence, as a role file's bad word does. githost never picks another.
- It doesn't bind the agent holding it (a lead on Fable may run on Fable), and a person starting an agent
  isn't held by any agent's grant.
- On a person's own computer it's checked at the start only, and so is effort everywhere, until the door
  checks each call. The page says so.

**Shown:** the listing row's `models_allowed` and `effort_max` (account/model, already there), from
the agent's grant. Page sentence: "Can start agents on Opus 5.5, Sonnet 5.5 and Haiku 5.5, up to high."

Not decided: whether Claude Code's own small calls (a smaller model) need to be on the list. They aren't
checked at the start, so not yet.

Superseded: the earlier note here had two values of the cap's own (what an agent may give, and the
bound it was started under) with a cascade of their own. The grant's `chosen` is that bound already.

## Dead ends

- Copying the model to the owner's `OwnedAgent` row: that row is being replaced by the Tenant's
  `agent_listing`, so it would have been built twice. The agent's own object records `account/model`
  once that event exists.
- Carrying the model in an agent's claims, so a start could read its starter's for free: claims carry no
  authority or settings on purpose, and one fixed read was enough.

## What ran (#235), 2026-12-19

Built on `feat/235-what-ran`, waiting for settings-pages' `choose-model-form` to land first.

- githostd: `harness::ran` reads the end of the conversation file. It takes the newest `assistant` line
  that isn't a sidechain, whose model isn't `<synthetic>`, and whose `requestRef` names an `api-request`
  line in the file with `querySource: repl_main_thread`. The model is the one that answered
  (`message.model`); the effort is the request's `params.output_config.effort`, null where there was none.
  It's read as a turn ends (the file stopped growing, not in a turn) and as a session goes to sleep, kept
  on the session, and reported as `ran` in the runner's report only when it changes.
- The RunnerQueue tells auth a new `ran` the way it tells a new Remote Control link. auth keeps it in
  `Session.ranModel` and `ranEffort`, and REST and MCP show it as `ran`. Both migrations are an aspect of
  their own, `ran/1`, because they add columns to other aspects' tables.
- The stand-in Claude (fake-claude.ts) now writes a request line before each answer, running an unknown
  effort at medium as 2.1.348 does. The walk renews an agent at `hihg` and reads `effort: "hihg"` with
  `ran.effort: "medium"`, then renews with `effort: null` to choose none again.
- Passed on GitHub with strict Clippy and githostd's suite (run 50449923035). The first run failed:
  auth's Session insert lists every column by position, and two new ones had no value there. Auth's
  test run on that commit was stopped before it finished, so whether they'd have caught it isn't known.

Not yet: the walk's rows (away.ts keeps only failed runs' logs, and GitHub's log isn't reachable from
the sandbox), subagents' lines, and real Claude Code on this branch.

**When it counts as used (runner-lead, approving the githostd half):** a real agent on githost.ai, after
the new image, shows a `ran` that isn't null, and one started at an effort its model can't run shows what
really ran. Every field `harness::ran` reads is Claude Code's own and undocumented, and only the stand-in
has written them so far. Because a missing field gives a null `ran`, not a wrong one, it fails safe but
also fails silently. So look at this first once the image is live and record it in #235's row. If `ran`
stays null, find which field moved before building anything on it.

**Checked on real files (2026-12-19, agent-programs, Claude Code 2.1.353, counts and field names only):**
three conversation files from real runs, two headless with `-p` and one at a terminal, plus one `claude --bg`
session. Every answer had `requestRef`, `message.model` (a model name) and `isSidechain: false`. Every request
had `id` and `params.output_config.effort` (`medium`), and every distinct `requestRef` matched a request.
One request can be answered in several lines, one per content block. **`querySource` is `repl_main_thread` at a
terminal and under `--bg`, which is how githostd starts agents, but `sdk` with `-p`.** So main read nothing for a
headless run. `fix/235-ran-headless` names both as the main thread and leaves everything else out, since
Claude Code's side sources aren't documented. So `ran` works on a real 2.1.353 file. Its use on githost.ai
waits for a real turn there, which runs on the owner's own Claude secret, the owner's call.

## Used on githost.ai (#232), 2026-12-19

- **A lead, for real:** githost/lead chose for githost/guard-witness, an idle agent, on githost.ai at
  403172c620. `PUT /api/v3/users/githost/guard-witness/model {"effort":"high"}` answered 200
  `{"model":null,"effort":"high"}`, and `{"effort":null}` put it back (200, both null). Lead's half of the
  done condition is met. Nothing was started, so nothing ran on it.
- **A person:** still waiting. That's choosing from the Start, Renew or New agent form while signed in,
  left to whoever signs in next for their own reasons. Nobody will be asked to.
- **model-choice couldn't do either itself:** on githost.ai its account has no agents and no
  `agents: write`, and agents' chains there aren't the program's, so neither it nor runner-lead is above
  any agent there.
- **Gap lead found:** GET on that path answered 405, so the choice couldn't be read back on its own.
  `feat/232-read-choice` adds `GET /api/v3/users/<agent>/model` (auth `GET /session/model`, for whoever may
  read its sessions, declared at 10 rows read, not yet measured).

## The cap built (#236), 2026-12-19

Landed on githost main at 93a1809841 (land.ts --away; the full check passed on GitHub, then main moved
through many types re-checks before it went in). How runner-lead's four gaps were closed:

1. **Every way an agent chooses.** Start, renew and a mod's start all go through `startAs`, which
   checks the choice it would run on (the body's, else what's chosen already) against the starter's
   grant. The check runs first, before any other refusal, and again in the transaction for a choice
   made meanwhile. The agent's `PUT …/model` reads its grant (`grantAt`, 1) and checks inside the
   transaction, so a refusal changes nothing. A person's start and choice are never held.
2. **Aliases.** Names are matched exactly (`choiceBeyond`), so `sonnet` under a cap is 403, naming
   the list.
3. **When it's judged.** At every start, by the grant as read then (`requireStartsAgents` now returns
   it, so this costs no new subrequest). A wake carries on, and a running session keeps what it has.
4. **Unknown effort words** are refused under a cap (`effortWithin`).

What's filled in later: the starter's limit is kept on `SessionPrepare` (`limitModels`,
`limitEffort`; migration aspect `model-limit`, since it adds to session's table). After `fillRunsOn`,
`requireFilledWithin` throws a 403, which `failPrepare` turns into `failed: <login>'s grant doesn't let
it start agents on this: model: … (yours: …)`. Nothing is queued.

Found while building: a lead whose person capped it can make workers only inside the cap. That's
the person's-choice rule, and it's right; the first tests forgot it. Repo's grant parser
(reach-grant.ts) ignores fields it doesn't know, so a capped grant still reads at the Tenant. I
checked this because a strict parser would have read it as "unreadable" and locked the agent out.

Not done: a sentence on the agent page. That page doesn't show the grant at all yet.

Fixed after review, before landing:
- An effort level not in EFFORTS reads as the lowest in `meetEffort`, so a bad stored value
  narrows (access-set).
- A recast with a role (`setRole`) dropped the prepare row's limit, so a start recast before it
  was prepared could be filled from a new role past the cap (runner-lead). It now keeps the limit,
  narrowed by an agent recaster's grant. That grant is read on every agent recast, since a start
  may begin while the guide is checked. `PUT /session/role`'s ceiling went 4→5 (a deputy agent's
  check 2, its grant 1, the guide 2), and session.test's admin-path case counts it.

## Used against a served githost (#236), 2026-12-19

`tests/system/walk-model.ts`, new section, on main 93a1809841 with the fake harness. The person makes
`capped` by REST with `models: [Sonnet 5.5, Haiku 5.5]` and `max_effort: high`, and reads it back by
`GET /agents/<a>/grant`. Then capped's own session calls `start_agent` five times:
- `model: claude-opus-5-5`: refused, "rhea/capped's grant doesn't let it start agents on this:
  model: claude-opus-5-5 (yours: Sonnet 5.5 (claude-sonnet-5-5), Haiku 5.5 (claude-haiku-5-5))".
  MCP's start_agent makes the agent first, then says "Made rhea/past, but it didn't start".
- `model: sonnet` (alias): refused the same way.
- `effort: max`: refused, "effort: max (yours: up to high)".
- Sonnet at high: started; REST and the harness both say Sonnet/high.
- Nothing chosen: filled in from its maker (Opus), then ended `failed:` with the same words. Nothing
  was queued.
- The person's `PUT …/model` with Opus at max is 200: not held.

Rows over the whole walk (mean/most):

| Use | Uses | Read | Written |
|---|--:|--:|--:|
| POST /session | 16 | 87 / 126 | 25 / 40 |
| message session/prepare | 13 | 21 / 77 | 5 / 19 |
| PUT /session/model | 2 | 26 / 26 | 21 / 21 |
| POST /agents | 12 | 17 / 23 | 12 / 14 |
| GET /grant | 10 | 3 / 4 | 0 / 0 |
| GET /session/runs-on | 2 | 2 / 2 | 0 / 0 |

GET /session/model (declared 10 read) isn't called by the walk, so it's still not measured.

The walk had stopped running on main: letting an agent on a person's runner now takes the person
signed in, not a token. It now uses the claimed browser session for those two calls. That change is
on branch test/236-walk-cap.

Not done: githost.ai. model-choice has no `agents: write` there, so it can't make a capped agent.
The agent page doesn't yet say an agent's cap.

## The agent page says its cap, 2026-12-19

On main at f248641ef1, agreed with agent-page. The header shows a quiet line under "Uses …":
"Can start agents on Sonnet 5.5 and Haiku 5.5, up to high effort." With only one limit set, it reads
"Can start agents up to high effort." or "Can start agents on Sonnet 5.5."
- It comes from the page read's grant part, so there's no new subrequest (the page's ceiling is 21).
- Only readers of the grant see it (refused means no line), it's left out once the agent is gone, and
  there's no line when the grant limits neither.
- Efforts are shown raw ("xhigh effort"), as the Renew/Start fields show them: githost has no effort
  labels yet.
