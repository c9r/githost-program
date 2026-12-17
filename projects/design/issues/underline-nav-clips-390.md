---
state: done
assignees: [design-system]
labels: [ui, sweep]
parent: projects/design/issues/sweep-collab.md
---

# A tab strip that scrolls cuts its first tab mid-word on a phone

At 390 the pull request's tabs scroll to the current one and show "onversation" or a lone count "3" at the left edge; the repository's tabs and the Code sub-nav do the same ("Code", "Tags", "Ref log"). GitHub fades the edge or scrolls by whole tabs.

Done when: a scrolled tab strip at 390 never shows a tab cut mid-word without a fade.

## Notes

- 2026-12-13, sweep-collab: found in the sweep's first shots (pull request, compare, queue, Actions and commit pages; day and night at 1440, 390 and 2000).
- 2026-12-13, sweep-account: an organization's tabs (/routing and its People, Teams, Agents,
  Settings) do the same at 390: cut at both edges ("eople", half an Agents icon).
- 2026-12-14, design-system: verified at 390 on a pull request, the repository and Code navs, and
  an organization. A scrolled strip fades at both edges (the widened masks of 1cae066a3), with no
  hard cut mid-word.
