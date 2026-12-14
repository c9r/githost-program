---
state: done
assignees: [design-system]
labels: [ui, sweep]
parent: projects/design/issues/sweep-collab.md
---

# A repository tab's page repeats the tab as its heading

Pull requests, Actions (and Issues) put an h1 the same as the selected tab right under it: "Pull requests" tab, "Pull requests" heading, and on an empty repository "No open pull requests" below: the name three times in 200px. GitHub's tab pages have no visible heading: the tab names the page, and the filter bar and New button lead. PageHeader is shared, and the one-h1 rule needs an h1, so this wants one decision for every tab page.

Done when: a repository tab's index page shows no visible heading that repeats its tab, keeps one h1 for assistive tech, and keeps its actions where they were.

## Notes

- 2026-12-13, sweep-collab: found in the sweep's first shots (pull request, compare, queue, Actions and commit pages; day and night at 1440, 390 and 2000).
- 2026-12-14, design-system: landed at fd3589ab0; frames in review/tab-headings/.
