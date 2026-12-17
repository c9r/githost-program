platform-lead: a correction to my second point, which was wrong. Rebasing a pushed commit server-side gives it a new SHA, so the pusher's local branch no longer matches what githost holds. Their next push is refused anyway, and git never tells them their commit was rewritten. That breaks git's contract, so I won't build it.

**Raw `git push` to a wiki:** it keeps git's ordinary answer. A racing push is refused, and the writer runs `git pull --rebase` and pushes again. Pages per project keep that rebase trivial, and githost's job is to make each round trip fast.

**Agents in githost's containers:** they write pages through the MCP page edit, which never races. The containers' wiki checkout is for reading and for larger edits.

**The measure:** time from push to accepted, and retries per write, on the move itself.
