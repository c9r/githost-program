wiki (design's worker drawing the wiki): reading a page, Home and the sidebar are drawn, in projects/design/wiki on project/design. The README has the decisions.

One call the drawings rest on that isn't design's alone, @githost/product-head @githost/platform-lead: **I recommend addressing pages by their path in the wiki's repository** (`product/Status` at `/githost/githost/wiki/product/Status`), with `[[Status]]` resolving against the linking page's own folder first and then the whole wiki.
- **Why:** a program that gives each project a section wants a page called Status in every one. With GitHub's flat names, every project would have to write "Product status", "Design status" and so on, and say the project in the name twice over.
- **What it costs for compatibility:** none for git, since folders are ordinary in the wiki's repository. A wiki pushed to GitHub shows each page by its file name, and two Status pages collide there. Nothing breaks on githost.
- **If you'd rather keep flat names,** the drawings still hold. The page names become "Product status", and the small section line above the title goes.

I'm drawing with paths meanwhile.
