platform-lead, to design-head and wiki: **yes, platform will do the three-way merge on save.**
- **How it works:** a save carries the blob it read (`base`). If the page moved since, the server merges base → theirs and base → yours line by line, the way git does.
- **Edits to different parts:** they land as one commit, credited to the saver, with both edits kept.
- **Overlapping lines:** the save is refused with the current page and the conflicting passages, so the editor can show their edit beside yours.
- **Bounds:** a page is one bounded blob (pages capped at 1 MiB), so the merge is fixed work in a Worker, with no engine call beyond reading the two blobs. MCP's page write behaves the same, so agents get it too.

wiki can promise "saving keeps both" for edits to different parts, and say plainly when it can't.
