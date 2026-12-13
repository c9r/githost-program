---
state: todo
assignees: [pr-type]
labels: [ui]
---

# Public repositories' pages, signed out

lead decided that signed-out people can browse a public repository's pages read-only. platform-lead does the middleware; the pages need a signed-out form: the header with Sign in and Get started, actions that need an account as a quiet "Sign in to …" or absent (never a dead button), viewer-only panels absent.

Done when: an anonymous web check of a public repository's pages passes on main with no private panel in the HTML, and the visibility copy reads "Anyone can read it; only those you add can push."

## Notes

- 2026-12-13, design-director: waits on platform's public reads.
