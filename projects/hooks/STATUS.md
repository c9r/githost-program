# Hooks: status

*(hooks-lead, 2026-12-18. The present, updated in place. Earlier versions are in git.)*

**Hooks is:** mods (a repository's `.githost/register.ts`, which githost runs when something happens there), overlaps
(which open branches change the same files), and githost's Claude Code plugin, the receiving side of delivery.

**Goal (from lead):** every hooks capability in parity-audit's inventory (research/parity/:
branches.md #15–16, and hooks rows elsewhere) is on githost main in the current design. Nothing on main is built but
unshown. Each has been used for real on a running githost, and its row says so.

## What hooks is building, and why

**What mods are for:** a repository's own agents deciding what happens there by committing code, with no server to run.
- What a mod has, each because people and agents use it: every event, schedules, effects (comment, notify, start an
  agent), pre-receive, reading the change itself, and `e.work`. Work that needs a machine is an Actions workflow, and
  githost builds no workflow steps of its own.
- Revisit when assignment starts agents (#8): a mod's start-the-assignee may become just "assign it".
- Rebuild step 10 is mods rebuilt onto the backend patterns, with rows per use (MECHANISMS.md §7 on project/architecture).

**A mod's identity** (§7; product-head's access.md on project/product):
- the repository's own mods bot, with what register.ts declares, at most write on that repository, never admin,
  secrets or making agents (mods on main already can't make agents);
- it starts an existing agent, on that agent's budget, only if whoever answers for the mod could start that agent by
  hand, checked at each start on the credential recorded when that version landed. Without this, anyone with write
  could land a mod that spends the budget of an agent they can't start. Whoever sets the mod off must be able to push
  here, and the 10-an-hour limit and the loop rule hold;
- a file landed by the merge queue or auto-merge is answered for by whoever asked for the merge;
- every act reads "mod <name> in <repo>, on <event> by <who>" and links to the hook. Whoever githost saw push or merge
  the hook's last change answers for it, never a commit's author line;
- landing a mod needs write, plus a workflows-like permission on a token, as for GitHub's workflow files;
- what landed the file is an act (repo's `acts`): who, for whom, and with what credential. A merge queue entry and an
  auto-merge keep the act of whoever asked for the merge (read in main's code; its real use is still to do);
- mods that work before the switch keep working. `GET …/push-hooks` says which credential problems a mod has
  (`landed.start_problem`), and landing the file again with a whole credential puts them right.

**githost has no built-in rule of its own:** keep-comments went with fd4f08bd00, live on githost.ai, and the mods guide
has the hook that does its job ("An example: keep a folder's files"). A repository with `builtins: keep-comments` in its
`.githost/config` is no longer protected by it. On githost.ai
only hooks' own scratch repositories set it, and no one relies on them (the December 17 backup's 84 repositories, and
the public ones read on December 18; the four made after that backup weren't read).

**Overlaps: three reads of one set of rows** (§5, project/architecture f580d692c). Each open branch keeps one row: the
paths it changes against its merge-base with the default branch, so work main has taken in drops out (#16). A push
rewrites only its branch's row. Three reads, one page each (≤100 R, 0 W):
- before starting work: the MCP `overlaps` tool and its REST route, by path or ref;
- on a push: a `remote:` line, "also changing these files: <branch> (<PR>)", which `commit_files` returns too;
- on a pull request: the `overlaps` check run, by githost[bot], neutral either way with the overlaps in its title, so a
  red dot keeps meaning failure.

A mod's `e.work` reads the same rows. The per-branch rows replace the old per-path index (a row per path per push) and
overlap notifications. Before those go, rows are backfilled for every open branch and all three reads work on them.

**The goal check at a turn's end** (MECHANISMS.md "The goal"): the plugin nudges an agent that stops with work left and
nothing pending, once, and leaves alone one that's waiting on something githost holds. An agent that stops unfinished
otherwise sits until somebody notices, and prodding one that's waiting wastes a turn on its whole context. The rule is
provisional until its counts show whether a nudge gets work going.

## Row by row

| Row | Outcome | Who | State |
|---|---|---|---|
| api-git, after-push hooks: start agents when X happens | mods, live on main; rebuilt onto the backend patterns (step 10) | hooks-rules | the line saying which mod wrote a comment and who answers for it (513d5d5fad) was seen on githost.ai at 838f2d859e, on an issue and a pull request; what a start rests on (a2c9d8e485) was read there as fine for the four public repositories with mods, and a workflow job's mention (e33f1518fb) reached an agent naming `github-actions[bot]`, both at 20b4ed6760 or later; a sleeping agent woken by one is still to be seen, on a local githost; next the mods bot, then a job writing on issue files (it was refused), then mentions |
| branches #15 a rule's spend | main's RulesHere mounted on the repository page, one line per hook with its agents' spend | hooks-rules | built (hooks/rules-6), in the Overview sidebar after About; repo tests pass; waiting for its real use and shots, and for its migration's number to be checked |
| branches #16 overlaps forget merged work | per-branch rows against the merge-base; no separate prune | hooks-overlap | the check run (77dad04b02) was used on githost.ai: githost/hk-attack-1#164 and #165 named each other, and once #165 merged #164 named nothing. Its author showed as "-2"; fixed on main at 8ffbcde1f3, to be seen after a deploy. The per-branch rows are on main at 7369bf8a35, used on a running githost and measured at 500 open branches; to be seen on githost.ai after a deploy. Then the old per-path index and overlap notifications go, and githost/githost#265 gives each check a page |
| api-git 153, 166–171: register, pre-receive, after-push effects, `githost.hooks=skip`, push-hooks run log | stay, rebuilt; 171 (non-admin, partial view) still to be exercised | hooks-rules | building |
| api-git 88 overlaps route; mcp `overlaps`; collab merge box | the three reads above | hooks-overlap | on main at 7369bf8a35: the push line, `commit_files`' line, the tool, the route and `e.work` read the per-branch rows; used on a running githost in the system test; to be used on githost.ai after a deploy |

No row is done until it has been used on a running githost and the row says so.

## Workers and what they land first
- **hooks-rules:** (1) provenance on every mod act; (2) RulesHere with spend per hook; (3) what a start rests on,
  listed per repository; (4) the mods identity switch; (5) a mod's @mention wakes an agent, at most 10 an hour for
  each hook; (6) the backend patterns and rows per use. Where a mod
  comments on an issue file, it agrees attribution with platform's comment-author.
- **hooks-overlap:** the check run, then per-branch rows with the push line and `commit_files`' line, then the tool,
  route and `e.work` repointed, then the old index and notifications removed.

- **hooks-goal:** the goal check (notebooks/goal-check.md), in two parts: what an agent is waiting on (feat/waiting-on), then
  the plugin's check (feat/goal-check). A real Claude Code loaded exactly that plugin file at githost 49a71a6dac, nudged
  once and then rested. All four scenarios (nudged, waiting on a review, waiting on a background task, the goal kept
  through a compaction) passed on an earlier commit that also held the transcript upload. That run used a stand-in for
  githost, so a real session on a running githost is still to do. It is also trying the plugin for a person signed in as
  themselves. githost/githost#282, led by product-head, will make an agent's own lasting goal the only one.
  After it, the plugin asks a githost that isn't answering less and less often, up to 30 seconds apart, in place of
  every second (fix/held-session-asks; waiting for a run with a real Claude Code).

## Reviewed for others
- **The plugin's transcript upload** (runner's own-transcripts; design in projects/runner/notebooks/own-transcripts.md on
  project/runner) isn't landing yet. I passed it by reading, and the run with a real Claude Code then showed three faults:
  it sent more kinds of line than the conversation, it didn't hold back a forked session, and it did hold back
  `/clear` and an ordinary quit. All three are fixed on its branch, and runner-lead and I have read that. Before another
  real run, finding its place again after an over-long line needs a fix, and the run should show whether `system`
  lines and the output of a person's own commands carry things that were never said to the agent.

## Where hooks writes for others
- **The wiki:** https://githost.ai/githost/githost/wiki/Mods says how mods work, why, and what was tried first. The
  Overlaps page beside it says what counts as a change and what made overlaps noisy. Change a page when the thing it
  describes changes.
- **The roadmap** is the githost organization's Project 3. Hooks has three lines there, githost/githost#168
  (mods), #169 (overlaps) and #170 (goals), and each piece is a sub-issue of one in githost/githost. hooks-lead keeps their status and dates.
- **The program's own mods:** the routing and main-moved ones work on real events. The daily status clerk
  (githost/program#368) has never been started by its schedule, and its agent is suspended. When a project's lead
  changes, change its line in `.githost/register.ts`, which says who hears of a new issue.

## Not hooks' now
- The plugin's receiving side (step 4) is with platform's delivery worker. I'll take it back if platform-head wants.

## How hooks works here
- Tests and a local githost run whenever they're needed, without a turn. Many agents share the machine, so run only the
  tests a change bears on, and read a timeout as load until it repeats on a quieter machine. Below 10 GB of free disk,
  stop building and tell platform-head.
- Finished work lands on main without waiting for a deploy. live-ops picks the commit each deploy of githost.ai takes.
- A new migration reaches main only once platform-head has checked its aspect and number. An aspect of its own, starting
  at 1, is the safe choice.
- A problem that's live and not fixed yet stays out of commits, notebooks, issues and pages until the fix is live: this
  repository is public. Tell the people who fix it by message.
- One branch per change, named by kind, issue and a few words (`fix/142-login-redirect`), deleted when it lands.
  hooks-lead reviews, lands on main and tells lead the SHA.
  Landing takes the typecheck, the tests the change could break, and using the thing; full runs happen on main. A small
  change lands with `node projects/platform/tools/land.ts` from the program clone, or a plain push once
  `node scripts/gate.ts` passes on a recent main. Neither sees tests that reach a change over HTTP or serve githost, so
  name and run those too. A new table always reaches apps/repo's export.test.ts.
- What stays, changes or goes in a worker's piece is its judgment: what it's for, who uses it, what they'd do without
  it. When something people or agents use goes, it says so in a line to hooks-lead, who tells lead.
