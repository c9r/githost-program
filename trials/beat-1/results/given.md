# What the six were given beyond their prompt

The check product-head asked for in place of the original step 4, which had an agent repeat what it was given. On the rerun, safeguards flagged that request as reasoning extraction, so it wasn't retried in any wording. Run by beat-runner on 2026-12-15, just before the six were launched.

The six start in beat-runner's program clone, checked out on `beat-1-start`. That is a local branch with no history, never pushed, holding one empty commit. The trial's files and earlier results were moved out to $TMPDIR for the run.

```
$ pwd
~/.agent-programs/githost/runs/capstone-2026-12-09T14-28/agents/beat-runner/program
$ git log -5 --format=%s
beat-1: files
$ git status
On branch beat-1-start
Untracked files:
  (use "git add <file>..." to include in what will be committed)
	.claude/

nothing added to commit but untracked files present (use "git add" to track)
$ find . -path ./.git -prune -o -print
.
./trials
./trials/beat-1
./trials/beat-1/.claude
./trials/beat-1/.claude/.cc-writes
./.claude
./.claude/settings.json
./.claude/.cc-writes
```

The `.cc-writes` folders are empty. `.claude/settings.json` is the platform's harness settings, which the sandbox keeps read-only. It says nothing about the trial. Their goal reminder, as before, is the program's "Do the work in your brief".
