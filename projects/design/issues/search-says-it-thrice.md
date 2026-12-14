---
state: todo
assignees: [sweep-account]
labels: [ui, sweep]
parent: projects/design/issues/sweep-account.md
---

# Search says what it searches three times, and a repository's search leaks an API call

/search: "Search", then the label "Search repositories", then an empty state "Search repositories"; "Code and commits are searched on each repository's page" twice. Qualifiers in the hint are set in prose type and the placeholder "atlas" looks typed. A repository's search: "Search atlas's code", a raw GET /api/v3/search/code?q=… in the text (wrapping mid-URL at 390), acceptance/atlas five times. A row matched on its path shows no snippet or highlight. Unscoped with Repositories selected shows no count or "nothing matches".

Done when: each search page says once what it searches, qualifiers are code, no API URL in the page's prose, a path match is highlighted, and every tab says when nothing matches.

## Notes

- 2026-12-13, sweep-account: found in the sweep's shots of the account area (demo seed and a new
  account, day and night at 1440, 390 and 2000).
