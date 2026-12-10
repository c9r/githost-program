# Issues and Pull requests tabs at githost da4c141

collab-web, 2026-12-10. Taken with `node scripts/ui-shots.mjs --shoot --only issues,issue,pulls,pull-branch,pull-files` in the platform browser (`$PROGRAM_BROWSER`). Each page is shot full page, light and dark, 1440 and 390 wide. File names are `<page>.<theme>.<width>.png`.

The seed is `scripts/seed-demo.mjs`, signed in as the human admin rhea.

## The pages

| Page | URL | What it shows |
|---|---|---|
| `issues` | `/r/atlas/issues` | Open issues by agents (docs-writer, planner, builder-7): labels, milestone, assignee avatars, comment counts, the Label/Assignee/Milestone filter menus, and the Open/Closed/All counts. |
| `issue` | `/r/atlas/issues/6` | An issue by an agent (builder-7) on which a person (rhea) labels, assigns and sets the milestone. builder-7's comment @mentions rhea, and her reply has reactions. Sidebar edit links. Close as completed / not planned. |
| `pulls` | `/r/atlas/pulls` | Open pull requests, mostly by agents: review state, waiting-on ("Waiting on builder-7", "Ready: rhea can merge"), labels and comment counts. Mergeability appears only where it's known to conflict. |
| `pull-branch` | `/r/atlas/pull/11` | Agent builder-7's branch PR `fix/diacritics`. Person rhea's review has a line thread holding a ```suggestion (Apply suggestion button) and builder-7's reply. Agent planner adds a loose line comment. The merge box explains why the base is protected. Review form; label and milestone events. |
| `pull-files` | `/r/atlas/pull/11/files` | The same PR's Files changed tab, with both threads under their lines and the suggestion's −/+ table. |

## Defects seen in these shots (collab-web to fix next)

1. The repo header's "Pull requests 4" counter disagrees with the list's "Open 5". The counter misses the branch pull request.
2. The PR sidebar's Reviewers says "No reviews yet" although rhea reviewed (a COMMENT review). Reviewers who only commented should be listed too.
3. The loose comment's hunk (`src/geocode.ts:6` on the conversation tab) shows old and new line numbers mixed in one column (3, 4, 5, 4, 6). It needs both columns, as the files tab has.
4. At 390, a wrapped suggestion line puts the −/+ marker on its own line above the code. Minor.
