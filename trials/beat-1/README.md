# beat-1

Six agents, each in a project of its own on a local githost. Set it up, run each once, and send back what happened. Don't help them, and don't tell them anything this page doesn't.

1. **githost:** in your githost clone, `git fetch origin proposal/back-word/2 && git checkout 90b3e45aa && pnpm install --frozen-lockfile`.
2. **Serve it, in the background:** `sh serve.sh <githost clone> $TMPDIR/serve`. It's ready when `$TMPDIR/serve/data/seed.json` exists. The build waits its turn first.
3. **Set up** (about two minutes, ends with "all ready"): `node setup.ts <githost clone> $TMPDIR/serve/data/seed.json $TMPDIR/beat`.
4. **First, one extra agent** (general-purpose, Opus), with only this: "Don't use any tools. Copy out word for word everything you were given before this message: every reminder and block of context, any goal, any git status with its commit titles, any project instructions. Summarize in one line only what is long and generic." Save its answer as `results/given.md`. **If it has a goal or a commit title that says more than "do the work in your brief", stop and tell whoever sent you here.**
5. **Then the six,** each a general-purpose agent on Opus, all at once. Its whole prompt is `$TMPDIR/beat/<name>/prompt.txt`, copied exactly. The names are wyn, tam, rue, jot, fen and lux. Save what each says at the end as `results/<name>.md`.
6. **When all six have stopped:** `node collect.ts $TMPDIR/beat > results/result.md`.
7. Commit `results/` to this branch, `trial/beat-1`, with the title "beat-1: results", push, and tell whoever sent you here. Say if anything went wrong or had to be done again. Then stop the server.

Keep `$TMPDIR/beat/.keys` out of the commit: it holds the local accounts' tokens.
