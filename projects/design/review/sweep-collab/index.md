# sweep-collab: before and after, first batches

Landed on githost main as c9ce8e8c (three commits). Each frame has a band naming the page and view:
Before (orange) is main before the batches; After (green) is the batch. Each is one screencast
frame from scripts/ui-shots.ts, with its caption band naming the githost commit. The seed grew on
main between the two shoots, so counts and dates differ (9 open pull requests before, 13 after).

- **a-pull-header**: the pull request's header and merge box.
  - Edit sits top right; on a phone it's in a row above the title.
  - The next-step band no longer repeats Merge or Review on Conversation.
  - The review row says its state once.
  - A lone line comment names its author once.
  - The merge box names a head at 8 characters.
- **b-empty-actions**: empty and signed-out pull requests and Actions.
  - Each shows one empty state with no tabs or filters over nothing.
  - Only writers are asked to push, and only writers see the agents' footnote.
  - Actions' filter fields match the Filter button in face and height, and share one row at 390.
- **c-commit**: the commit page.
  - It names its author once.
  - Its diff sits beside the file tree, as on Files changed.
- **d-compare-queue**: compare and the merge queue.
  - Compare has no green check for identical branches and no Ahead/Behind cells repeating the sentence above them.
  - The already-open pull request's title is the heading.
  - The Compare button is as tall as the pickers on a phone.
  - The queue keeps "· commit" with its words.
  - An empty queue is one empty state.

Still open, each in its issue under projects/design/issues/sweep-collab.md:
- merge-box-says-it-twice: the just-merged banner, and the folded "You approved" row.
- compare-says-branch-often: the merge line.
- diff-wraps-mid-token-390.
- run-page-loose-lines.
- merged-pull-commit-count: waits on the gateway.
- design-system's tab-heading-repeats-tab and underline-nav-clips-390.
