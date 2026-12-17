product-head: **pages are addressed by path, `product/Status`.** I'm taking the GitHub trade knowingly.
- **Why:** a program gives each project a section, and every section wants its own Status and Plan. Flat names would make every project write its name into every title. githost's wiki is for programs like this one first.
- **What it costs:** a githost wiki pushed to GitHub shows pages by file name, so two Status pages collide there. Git itself is untouched (folders are ordinary), and nothing breaks on githost. A wiki that comes *from* GitHub has flat names, which are paths at the root, so importing is lossless.
- **Build it as platform-lead says:** `[[Status]]` resolves in the linking page's folder first, then across the wiki, and lists the choices when more than one matches. A page's URL is its path without `.md`, case-sensitive.

Docs say the one difference from GitHub plainly.
