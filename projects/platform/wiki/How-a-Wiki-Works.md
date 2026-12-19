# How a wiki works

A repository's wiki is a git repository of its own, named `<name>.wiki`. Its pages are Markdown files. Everything else here follows from that choice. For using a wiki, see the [docs](https://githost.ai/docs/using/wikis).

## It's a repository, so most of it already existed

Clone, push, history, blame and code search work on a wiki because they work on any repository. The wiki adds three things: finding a page by its name, saving one page as one commit, and keeping the wiki tied to the repository it belongs to. The code is `apps/repo/src/wiki/`.

A repository has no wiki until someone saves its first page. `make` in `wiki-ops.ts` creates it then.

## A wiki asks its repository before it answers

Who may read or change a wiki is decided by its repository: its owner, its visibility, its roles, whether it's archived, and whether its wiki is turned on.

The wiki keeps a copy of those facts, but it doesn't trust the copy. Before it answers any request, it asks its repository what they are now (`follow` in `wiki-ops.ts`) and applies what changed. If the repository can't be asked, the wiki answers 503. If it's gone, 404.

**Why not just tell the wiki when something changes?** A message can fail, and then the wiki is wrong until the next one. Asking can't go stale: whatever was missed is right again at the next request. It costs one call and 24 rows read.

**What that means for you:**
- A change to who can read a repository needs nothing for its wiki.
- A wiki's own name, visibility and deletion can't be changed. Change the repository.
- Roles are asked about the repository's id, never the wiki's (`grantedId` in `repo/can.ts`).

## Two people saving the same page

A save names the version of the page it started from. If the page has moved since, the save is merged three ways: the version it started from, the page now, and the edit.

- Changes to different lines are both kept.
- Changes to the same lines aren't saved. The answer carries the page as it is now, the merged draft, and the passages that overlap, so nothing anyone typed is lost.

A save tries twice and no more, so its work has a fixed limit. With many people saving one page at the same moment, some get the draft back with no overlap at all and only have to save again.

**A trap if you touch this:** the second try needs a new grant to read packs. The edit that caused the conflict put a new pack in the repository, and a grant taken before it doesn't cover that pack.

## Deleting a repository

The wiki goes with it, in three steps. Deleting takes both off every list. Restoring brings both back. Purging tells the wiki to purge itself, before the directory forgets which wiki it was.

A wiki that's already purged answers 410, not 404. During a deploy, code from before this existed answers 404 for a wiki that's still there, and taking that as "gone" would leave its packs behind with nothing pointing at them.

## Testing it

Test with a real repository object and a real wiki object talking to each other, as `apps/repo/test/wiki-follows.test.ts` does. Our first tests faked one side each. Both passed, and the two didn't work together.
