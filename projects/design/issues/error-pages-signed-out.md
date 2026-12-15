---
state: done
assignees: [sweep-account]
labels: [ui, sweep]
parent: projects/design/issues/sweep-account.md
---

# The 404 and 500 pages offer only signed-in ways on, and 500 shows "unknown error"

Signed out, a 404 offers "Go to Overview" and "Repositories" (both need a session) and says "Its admins can add you on its Access page". The 500 page says "This page couldn't be built" and gives "unknown error" as the message to report. GitHub's 404 offers sign in and a way home.

Done when: signed out, the 404 and 500 offer Sign in and Docs and speak to someone signed out; the 500 says plainly that something went wrong and gives something useful to report, or nothing.

## Notes

- 2026-12-13, sweep-account: found in the sweep's shots of the account area (demo seed and a new
  account, day and night at 1440, 390 and 2000).
- 2026-12-13, sweep-account: done on githost main (897e0856). 404 and 500 say what's true for whoever reads them: signed out, Sign in (back to this page) and Docs; signed in, Go home and Repositories. The 500's message shows only when there is one, and Try again reloads this URL.
