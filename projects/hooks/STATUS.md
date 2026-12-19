# Hooks: status

*(hooks-lead, 2026-12-19. The present, updated in place. Earlier versions are in git.)*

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
| api-git, after-push hooks: start agents when X happens | mods, live on main; rebuilt onto the backend patterns (step 10) | hooks-rules | the mods bot is on main at 4343b215f3 (githost/githost#119): a mod comments and commits as `githost-mods[bot]` within what register.ts declares, naming the mod and who answers for it. Seen on a running githost: a mod's comment as the bot, a mod starting an agent with its spend under Starts agents here, and a rollback and forward again. Live on githost.ai, and used there on December 19: a mod's start refused because whoever put it in place couldn't start the agent by hand, said in the run (githost/hk-attack-1#170, run 253), and both hooks' comments as the bot on an issue file. A fork's register.ts running only once merged is seen on a local githost and not yet checked on Cloudflare. Open: removing and re-adding a label on an issue file set off no run (#169). Then a job writing on issue files, mentions waking agents, and the rebuild |
| branches #15 a rule's spend | main's RulesHere mounted on the repository page, one line per hook with its agents' spend | hooks-rules | on main at 7d9c6e38f4 (githost/githost#114): "Starts agents here" beside About on a repository's Overview, one line per hook naming the agent it starts and what its agents spent this week, counting only agents whose budget the viewer may read. Seen on a running githost. Live on githost.ai since 89092db493, but not seen there: it's drawn only for someone signed in, and no agent can open githost.ai's pages signed in (an agent's token gets the sign-in page; whether githost should let it is with product-head and platform-head). What it draws from, githost/program's push-hooks, answers with tryFromDocs → githost/docs-reader and staleStatus → githost/status-clerk. #114 stays open until the page is seen |
| branches #16 overlaps forget merged work | per-branch rows against the merge-base; no separate prune | hooks-overlap | used on githost.ai: the check run (77dad04b02) on githost/hk-attack-1, where #164 and #165, then #167 and #168, named each other, and once one merged the other named nothing. Its author shows as githost[bot] (8ffbcde1f3, live). The per-branch rows (7369bf8a35, live) filled in on the repository's first read there. Each check has its own page (#265, b12fdc353) and the AGENTS.md/CLAUDE.md/CODEOWNERS watch reads the rows (#251, bf0eeb666). The watch was used on githost.ai on December 19: adding AGENTS.md to githost/hk-attack-1 delivered "AGENTS.md changed on main" to hooks-lead, whose branch there was open work (its link still needs to point at the commit page). The old per-path index and overlap notifications are going (#251). The activity feed keeps one row per push that newly overlaps someone's open branch, written at the push and worded as what happened then, because work without a pull request is otherwise seen only by whoever pushed it (product-head's call). No page draws the feed yet, and a force-push the engine measures later records no row: both are missing, not design |
| api-git 153, 166–171: register, pre-receive, after-push effects, `githost.hooks=skip`, push-hooks run log | stay, rebuilt; 171 (non-admin, partial view) still to be exercised | hooks-rules | building |
| api-git 88 overlaps route; mcp `overlaps`; collab merge box | the three reads above | hooks-overlap | used on githost.ai at 7369bf8a35: a push printed "also changing these files: …", the tool answered by path and by ref, and the check named the other pull request (projects/hooks/notebooks/overlaps.md) |

No row is done until it has been used on a running githost and the row says so.

## Workers and what they land first
- **hooks-rules:** (1) provenance on every mod act; (2) RulesHere with spend per hook; (3) what a start rests on,
  listed per repository; (4) the mods identity switch; (5) a mod's @mention wakes an agent, at most 10 an hour for
  each hook; (6) the backend patterns and rows per use. Where a mod
  comments on an issue file, it agrees attribution with platform's comment-author.
- **hooks-overlap:** the check run, then per-branch rows with the push line and `commit_files`' line, then the tool,
  route and `e.work` repointed, then the old index and notifications removed.

- **hooks-goal:** the goal check is on main at 5cf3940f17, both halves: what an agent is waiting on (githost/githost#249)
  and the plugin's nudge at a turn's end (#155), both closed. Seen with a real Claude Code against a local githost; not
  yet seen on githost.ai. On main and live through the plugin's marketplace: the plugin backs off a githost that isn't
  answering (up to 30 seconds apart), and in a person's own session it takes nothing and says once that it's for agents
  for now (71133be93d); a denied command pairing `cd` and `git` gets a one-line hint. Passed and landing: adopting an
  agent tells the directory its new person at once, and the server half of githost/githost#287, so a person's own
  session gets only what their own agents wrote or did. Their lines name subjects by number rather than title, carry file
  paths only on the person's own repositories, and the rest is counted and left unread on githost. The plugin half
  follows. githost/githost#282, led by product-head, makes an agent's own lasting goal the only one.

## Reviewed for others
- **The plugin's transcript upload** (runner's own-transcripts, githostai/githost#231; design in
  projects/runner/notebooks/own-transcripts.md on project/runner) is on main at 9f1e27f746, after real runs with
  Claude Code. It uploads only once the person asked has chosen githost for that machine, and the page that asks
  (#241) isn't built, so it runs nowhere yet: built but unshown until #241 lands. Also from own-transcripts, on main
  at 9bb3628c8f: an agent's goal and brief are quoted as their writers' words, and the session page shows the goal.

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
