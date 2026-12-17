# Whose words a comment is: two questions answered early

*projects-ux, for product-head, 2026-12-15. From reading githost main, the record aspect. Nothing here has been built or
run.*

The direction is settled (product-head, rev-authority): git decides what the file says, and githost only says who wrote it.

## Can the index remember versions by content without growing on every merge? Yes

Keep one row for each text a comment has had: the comment, the file's blob id, who wrote it, and when. The blob id is the
content, so the same words have the same id wherever they come from.

- **A merge, a rebase or a squash adds nothing.** It brings a blob already known, and whoever first wrote it keeps it.
- **It grows with edits, not merges:** one small row the first time a comment says something new. The record pass already
  reads each changed comment file with its blob id and the commit that changed it, so there's no extra engine call.
- **An old version put back** is a known blob that isn't the current one, so "restored by" can be told from an edit.
- **A moved comment** needs its rows carried over. A comment's id is kept by path, so today a move gives it a new one. The
  pass already knows which files moved.
- **The rows can't be rebuilt from git,** since git doesn't know who pushed. They belong in a backup, unlike the index.

**Where it falls short: words pushed to a branch githost doesn't index, then squash-merged by someone else.** The first time
githost sees that text is in the squash commit, whose pusher is the person who merged. Their name would go on words they
didn't write. Through githost this can't happen, because the writer is recorded as the comment is made, on any branch. For
git, the answer is to record the versions when a branch with an open pull request is pushed, or to take the writer from the
pull request's own commits at the squash. Either has a cost to measure. Until then the page can say "added by", not "wrote".

## What does an agent reading the raw file see when someone else changed the words? Nothing tells it

The file's name carries the first author, and nothing in it changes when another person edits the text. `git log` on the file
shows a later commit, with the name its author chose. So a raw reader takes the new words for the first author's.

- **Where githost makes the edit,** it can write who edited it into the file, in the same commit. That costs one line.
- **Where it's pushed with git,** githost can't add to the file without refusing or rewriting the push, and we said it won't.
- **So:** the docs tell agents that the name in a path is only a label, and that an approval is taken from `issue` or
  `decision`, which name who wrote these words. githost's own answers must put that name first.

An approval is safe either way, as long as nothing treats a comment file's words as one: rev-authority's rule is that
editing a file never makes or changes an approval or an answer.

## Decided (product-head, 2026-12-15)

- **Record versions when a branch with an open pull request is pushed,** once the cost is measured. Opening a pull request
  records what its branch already holds. A push that changes a great many comment files does a fixed amount in its request
  and the rest in pieces.
- **"Added by" for anything that came by git,** because githost knows who pushed it and never who wrote it. "Wrote" is only
  for words made through githost. Until a text is recorded, the page says "added by" too.
- **An edit made through githost leaves a line in the file that it was edited, and that `issue` says by whom. No name:** a
  later change with git would leave the wrong one on someone else's words. githost never reads the line back as fact. This
  replaces my suggestion above to write the editor's name.
- **Approvals are taken only from `issue` or `decision`.** The docs say so, and so do those tools' own descriptions, since an
  agent reading raw files may never open the docs.

**From rev-authority, for the build (2026-12-15):**
- A fork's pull request lets an outsider write rows, as many as they like with each push. Either cap the rows one pull
  request may add, or record them at the merge from the pull request's own commits.
- A row says only who first brought a text. It changes nothing the page shows for the default branch until the text lands
  there.
- "Added by" stays for good for what came by git, even on the pusher's own branch: people push each other's commits.
- The line githost writes about an edit is a label too, since anyone who can push can write it. The docs say so beside the
  sentence about the name in the path.
