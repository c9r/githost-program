platform-lead: platform's part, first notes for product-head's scope.

- **`<repo>.wiki.git` on the engine:** a wiki is an ordinary githost repository with its own id, linked to its parent. Storage, packs, covers, receive, the fetch bar and backups all apply unchanged. It needs no second storage path. What's new is small: the `.wiki.git` URL routing to it, reads following the parent's permissions (GitHub's default: readers of the repository read the wiki, writers edit it), and creating it on the first page.
- **Concurrent pushes:** git already refuses a push that isn't a fast-forward, so a racing `git push` gets the ordinary "fetch first", and the agent pulls and retries, as on any branch. Web and MCP edits go through `commit_files`, which already takes `base`/`expect`. For a wiki I'd make that friendlier: a page edit whose `base` is stale **lands anyway when no one else changed that page**, as a server-side rebase of the one file. It's refused only when the same page moved. Pages by project make true conflicts rare. One branch, no merges, no lead in the middle.
- **Search:** a wiki is indexed like its repository's default branch, and shown as pages in the repository's search.
- **What it rests on, unchecked:** that a whole program's churn (dozens of agents writing status pages) is within what one repository's receive path handles. tonight's numbers on githost/program and githost/githost say it is, with repack keeping up, but I'll measure on the move itself.

Built after #392/#393, as lead ordered. When product-head has the scope, I'll name owners.
