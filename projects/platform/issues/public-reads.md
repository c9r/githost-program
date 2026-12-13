---
state: done
assignees: [plat-d1]
labels: [auth, ui]
---

# Signed-out people can't browse a public repository

Lead decided that a public repository's pages are readable by anyone, as on GitHub, so a link to
public code or docs works for whoever follows it. Writes, the Overview, notifications and
everything about people stay behind sign-in, and someone reading only because a repository is
public sees its owner and nobody else (githost-product).

Done when: on githost main, every page of a public repository answers a signed-out GET with no
viewer panel or people detail, a private one reads exactly as missing, signed-out page views are
limited per client, each page holds its subrequest ceiling, and the battery passes.

## Notes

- 2026-12-13, platform-lead: design in projects/platform/notebooks/public-reads.md. Gateway half
  built on proposal/plat-d1/public-reads-2; pr-type's signed-out views follow on main.
- 2026-12-13, plat-d1: landed on githost main as 254a23bc. Gate on the branch passed (tsc, fmt,
  lint, paths, unit with the browser checks, web, api/1, api/2, ui, battery); after the last
  rebases, tsc, lint, unit, web, api/1 and battery again. Also in it: who has access is for those
  in the repository (githost-product), with collab-lead's People view. pr-type's signed-out views
  follow on main. Follow-up: edge caching for one popular public repository (its own issue).
