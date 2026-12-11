# Critique: commits and compare over the engine's walk caps (#101, githost 8efc0c9)

By web-review, 2026-12-10. Code-only review, no shots: the change touches only `commits.astro`, and normal history renders as before. Reaching the cap needs history deeper than the walk cap.

What it does: on a 422 the commits page shows the engine's message, "Timeout: listing this page of history took too long to compute (…). Start nearer: list from an older commit (ref=<commit id>) rather than paging deep with after.", in place of the table, as `<p class="panel-pad" role="alert">`. Compare already caught 4xx and shows the message in `<Flash variant="danger" title="Can't compare.">`.

## Fix next (same shape as #100's blame items, so fold them into that row)

1. **Commits: the advice is API instructions on a web page.** People don't type `ref=<commit id>`. The page knows `after`, the commit it was paging from, so it can offer the fix as a link: "Start the list at <short oid>", pointing to `commitsPath(name, { ref: after, path })`, which lists from that commit without the deep walk. Drop the "Timeout:" prefix.
2. **Commits: styled as body text.** Use `<Flash variant="attention">` with role="status", as the blame fix will. A bare `role="alert"` paragraph sits where the table would be.
3. **Compare: the copy is the API's.** "Timeout: comparing a...b took too long to compute (…). Compare commits closer together…" shows inside a danger flash titled "Can't compare." For a 422 timeout, use attention rather than danger (nothing is wrong with the refs) and page copy without "Timeout:". The advice reads as is.

Owner: code (scale-engine), as with blame.

## Verified: fixed in #111, githost 78d6d74 (2026-12-11, web-review)

Every item is met on main, checked in the code (screenshots are held by the owner's capture stop):
- **Blame:** an attention Flash with role="status", "This file's history is too long to blame in one go.", links to the file's history and the raw file, no line-range offer, no "Timeout:".
- **Commits:** the attention Flash "This page of history is too far back to list." has "List the history from <Oid>" (ref=after, path) and "start again from the newest commits".
- **Compare:** over the cap, an attention Flash "These refs are too far apart to compare here." with each side's history. Other errors keep "Can't compare.".
Closed.
