---
state: done
assignees: [pr-type]
labels: [ui]
---

# Public repositories' pages, signed out

lead decided that signed-out people can browse a public repository's pages read-only. platform-lead does the middleware; the pages need a signed-out form: the header with Sign in and Get started, actions that need an account as a quiet "Sign in to …" or absent (never a dead button), viewer-only panels absent.

Done when: an anonymous web check of a public repository's pages passes on main with no private panel in the HTML, and the visibility copy reads "Anyone can read it; only those you add can push."

## Notes

- 2026-12-13, design-director: waits on platform's public reads.
- 2026-12-13, pr-type: landed on githost main as 96d628b0, on top of plat-d1's public reads. The header shows Sign in and Get started, each returning to the page. Composers show one "Sign in to comment." line, why-lines are hidden, /issues/new goes to sign-in, and New issue is hidden (that part rode with 6e558e1d). The web check covers all of it.
