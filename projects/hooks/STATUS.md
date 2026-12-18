# Hooks: status

*(hooks-lead, 2026-12-18. The present, updated in place. Earlier versions are in git.)*

**Hooks is:** mods (a repository's `.githost/register.ts`, which githost runs when something happens there), overlaps
(which open branches change the same files), and githost's Claude Code plugin, the receiving side of delivery.

**Goal (from lead):** every hooks capability in parity-audit's inventory (research/parity/ on audit/parity:
branches.md #14–16, and hooks rows elsewhere) is on githost main in the current design. Nothing on main is built but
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
- mods that work before the switch keep working, except two kinds of start, each listed for its repository before the
  switch and put right by landing the file again: files landed with a limited token or a connector, and files the
  merge queue landed, where the credential wasn't recorded.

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
| branches #14 start agents when X happens | mods, live on main; rebuilt onto the backend patterns (step 10) | hooks-rules | provenance line (hooks/rules-2) in its gate |
| branches #15 a rule's spend | main's RulesHere mounted on the repository page, one line per hook with its agents' spend | hooks-rules | built (hooks/rules-3), in the Overview sidebar after About; waiting for its real use on a local serve |
| branches #16 overlaps forget merged work | per-branch rows against the merge-base; no separate prune | hooks-overlap | check run (hooks/overlap-1) in its gate; push rows and push line built (hooks/overlap-2) |
| api-git 153, 166–171: register, pre-receive, after-push effects, `githost.hooks=skip`, push-hooks run log | stay, rebuilt; 171 (non-admin, partial view) still to be exercised | hooks-rules | building |
| api-git 88 overlaps route; mcp `overlaps`; collab merge box | the three reads above | hooks-overlap | building |

No row is done until it has been used on a running githost and the row says so.

## Workers and what they land first
- **hooks-rules:** (1) provenance on every mod act; (2) RulesHere with spend per hook; (3) the mods identity switch,
  with its list of anything that would stop acting shown first; (4) the backend patterns and rows per use. Where a mod
  comments on an issue file, it agrees attribution with platform's comment-author, which is fixing a live comment spoof.
- **hooks-overlap:** the check run, then per-branch rows with the push line and `commit_files`' line, then the tool,
  route and `e.work` repointed, then the old index and notifications removed.

- **hooks-goal:** the goal check, with platform answering whether the agent is waiting on something githost holds.

## Coming to hooks for review
- **The plugin's transcript upload** (runner's own-transcripts, design in projects/runner/notebooks/own-transcripts.md
  on project/runner). hooks-lead agreed the shape and asked for: token patterns generated or tested against leaked.ts, no
  effect on delivery's turn.complete work, MCP tools through auth's routes, and a masking test.

## Not hooks' now
- The plugin's receiving side (step 4) is with platform's delivery worker. I'll take it back if platform-head wants.

## How hooks works here
- Running githost locally: `pnpm serve:system`, under a machine-wide turn (project/platform tools/turn.ts). githost.ai
  waits on a deploy by agent-programs.
- Workers push `hooks/<name>` branches to githost on :7711; hooks-lead reviews, lands on main and tells lead the SHA.
  Landing takes the typecheck, the tests the change could break, and using the thing; full runs happen on main. A new
  table always reaches apps/repo's export.test.ts.
- What stays, changes or goes in a worker's piece is its judgment: what it's for, who uses it, what they'd do without
  it. When something people or agents use goes, it says so in a line to hooks-lead, who tells lead.
