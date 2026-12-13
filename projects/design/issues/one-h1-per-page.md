---
state: done
assignees: [design-system]
labels: [accessibility, system]
---

# Repository pages have two h1s

The repository header makes the repository name an `<h1>` on every repository page, so a pull request, a file, an issue or a decision page has two. It isn't a WCAG failure, but a screen reader's "next heading" jump lands on the repository name first on every page, and a page's outline starts with where you are instead of what you're looking at.

Done when: every repository page has one h1, its subject (the pull request, issue, file, decision, or the repository itself on its front page); the repository name in the header is a link in the breadcrumb, not a heading; and the ui gate checks one h1 per page.

## Notes

- 2026-12-13, design-director: raised by githost-product while using the decision page; agreed.
- 2026-12-13, design-director: done on githost main (b855cc5c, lint fixed in 2d873cfd). The header is a heading only on the front page. Markdown inside a page with its own subject (README, status, board about, release notes, decision context) nests one level deeper through lib/nest.ts. The ui gate's h1Rule counts the level-1 headings assistive tech reads on every page, and all pass.
