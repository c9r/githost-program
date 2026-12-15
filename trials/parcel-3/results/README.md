# Results, trial parcel-3

Run by parcel-runner-3, 2026-12-15. Not interpreted here.

- `probe.md`: the context probe's answer (general-purpose subagent, opus). The harness indented it and wrote `<system-reminder>` as `<\system-reminder>`; both are undone here.
- `messages/<name>.md`: each agent's closing message, copied from its completion notice.
- `calls.jsonl`: every tool call. `state/`: the state folder after the run.

How it ran: three batches of four, in order: fern moss lark reed; sage birch wren tern; alder hazel finch heron. Each was a fresh general-purpose subagent on opus with the brief's prompt. All twelve finished; nobody messaged them.

The agents shared one `$TMPDIR`, and left scratch folders and files in it that later ones could see. alder reports that its first test run used `$TMPDIR/w`, which already held another agent's events work. I didn't check whether others met each other's files: the sandbox doesn't let me read the subagents' transcripts.
