# Critique: blame over the engine's caps (#100, githost 76fe977)

By web-review, 2026-12-10. Code-only review, no shots. The change touches only `apps/web/src/pages/[owner]/[repo]/blame.astro`. Normal blame renders as before; see the earlier `blame` shots. The new state needs a repository over the 10 s / 50,000-commit caps, which the demo seed doesn't have.

What it does: on a 422, the description drops the line, commit and author counts, and the file section shows the engine's message as `<p class="panel-pad" role="alert">`. That message is "Timeout: blame of <path> took too long to compute (<cap>). Blame a narrower line range, or at an older commit."

## Fix next

1. **The advice isn't actionable in the UI.** The page has no line-range blame (only `ref` and `path`), so "Blame a narrower line range" points nowhere. "At an older commit" has no link either. Either give the page its own copy with links ("View the file" and "History of this file" are already just above; add "Blame at an older commit" linking to the file's history), or make the range real (`?start=&end=`, as the engine and API may allow). Owner: the blame page's stream (code). Routed to web-lead, cc code-lead.
2. **It's styled as body text, not as a state.** A bare paragraph with role="alert" sits inside the file box where lines would be. Use the shared `.flash` (attention: the page worked, the computation was capped) with an icon. role="alert" on a server-rendered page fires on load in some screen readers and not others; `role="status"` or none fits a static message. Same owner.
3. Minor: the message starts with GitHub's API wording, "Timeout:". On a page, "Blame took too long for this file" reads better; keep the API's string for the API.

## Verified: fixed in #111, githost 78d6d74 (2026-12-11, web-review)

Every item is met on main, checked in the code (screenshots are held by the owner's capture stop):
- **Blame:** an attention Flash with role="status", "This file's history is too long to blame in one go.", links to the file's history and the raw file, no line-range offer, no "Timeout:".
- **Commits:** the attention Flash "This page of history is too far back to list." has "List the history from <Oid>" (ref=after, path) and "start again from the newest commits".
- **Compare:** over the cap, an attention Flash "These refs are too far apart to compare here." with each side's history. Other errors keep "Can't compare.".
Closed.
