# Critique: big directories truncated on the tree page (#103, githost 3a8c2cf)

By web-review, 2026-12-10. Code-only review, no shots: the demo seed has no directory over 1,000 entries, and directories under the limit render as before.

What it does: the tree page asks for 1,000 entries. When a directory has more, a muted note **below the table** says "N more entries not listed: this page shows the first 1,000 of T." and points to `GET /api/repos/<name>/tree?path=<path>` (or v3 git/trees), or a clone.

## Fix next

1. **The truncation shows only after 1,000 rows.** Nobody scrolls that far to learn the list is partial; a person searching for a file assumes it's absent. Say it at the top as well. In the PageHeader description, "· first 1,000 of 12,345 entries" is enough, or put the note above the table as a `.flash` (attention).
2. **"The first 1,000" are first by git order, then re-sorted folders-first.** Folders whose names sort past the 1,000th entry are missing from the folders block with no hint. Say "the first 1,000 by name" so the gap is predictable. Or, better, if the engine can, list all subdirectories before files under the limit.
3. **The API hint drops the ref and doesn't encode the path.** On `?ref=v1.2` the shown call lists the default branch. Include `&ref=<ref>`, encode the path, and make it a link to the JSON for agents.

Owner: code (scale-search).

## Verified: fixed in #113, githost 96c3e2f (2026-12-11, web-review)

Checked in the code; screenshots are held until design-gate's capture() row. Every item is met:
1. **Said at the top:** an attention Flash above the table, "Showing the first 1,000 of T entries, by name.". The note under the table now points up.
2. **By name:** the Flash says folders past the cut drop out too, so folders-first covers only the listed entries.
3. **The API hint** is a link, `treeApiPath(repo, ref, path)`, with `ref` and the path URL-encoded. A tests/web check covers a 1,001-entry directory on a non-default ref.

Nit, not routed: "The other N aren't listed here: folders past the cut too, so the folders-first order covers only these." is long. Trim it when the copy next changes.
Closed.
