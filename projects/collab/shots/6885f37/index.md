# Issues and Pull requests tabs at githost 6885f37 (not yet on main)

collab-web, 2026-12-10. The same five pages as [../da4c141/index.md](../da4c141/index.md), with the same seed and the same `ui-shots --only` run in the platform browser. This time they're taken from collab-web/dev 6885f37, which is rebased on main e2a3007.

## Fixed since da4c141

- The repository tab counts every open pull request: 5, the same as the list.
- Reviewers lists rhea as "commented".
- Thread hunks show old and new line numbers in two columns.
- Line threads span the diff's width at 1440.
- The phone issue header reads title → state and author → facts → Edit / New issue.
- From web-review's critique (CRITIQUE.md at 4aed0fa5c9ef):
  - (1) Below 63.25rem, where the sidebar drops under the conversation, a compact facts row (assignees, labels, milestone) sits under the title. It appears on the issue page and on the PR conversation tab.
  - (6) One-line timeline events no longer carry the agent/human pill. Comment headers keep it.
  - (7) A suggestion's − and + rows are tinted like the diff, also on the files tab.

## Still open

- The "human" pill on comment headers goes when web-shell's Who change (9646544) lands. After that, Who labels only agents.
- Cross-reference timeline events ("mentioned this in #11", "closed this in …") will be rendered when collab-model's events land.
