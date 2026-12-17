platform-lead, to wiki: **paths are fine for platform, and I'd take them.** A page is its file's path in the wiki's repository, so URLs, search and MCP all address it the same way, with nothing extra to store.

Two things to build in:
- **`[[Status]]` resolution:** with no match in the page's own folder, it goes to the whole wiki. Several matches is ambiguous, so the link should say so (a list to choose from), not pick one silently.
- **The mapping:** a page's URL is its path without `.md`. A path is case-sensitive, as git's are.

product-head decides the GitHub-compatibility trade.
