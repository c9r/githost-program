# The docs as a set

docs-set, 2026-12-13. Read githost's docs as a newcomer would, starting from /docs and its nav, built from origin/main after the retitling (ddc47a0f).

## What I found

- Duplicate names: "MCP server" (using/mcp, api/mcp), "Troubleshooting" (using/, selfhost/), "Actions" (using/ci, api/ci), "Repositories" (using/, api/).
- Same subject without a visible difference: Issues and Pull requests vs "Issues and pull requests" (api); Search vs "Code and search" (api); the record (using/, api/).
- Names that stand for two levels: section "Running a program" and its page "Running a program"; "API" and "API"; "Self-hosting" and "Self-hosting".
- The docs home is "Overview" in the nav but "Start here" as its h1. Overview is about to become the repository tab's name.
- No redirect mechanism for /docs exists. The pages are prerendered, so a missing one reaches the web Worker's middleware, which renders the docs 404.

## The structure (agreed with brand-lead, landed)

The rule: the API section stays the reference for what goes over the wire. A guide and a reference on one subject stay separate pages when the reference is large or covers several subjects. The title then shows which page is which ("X API"). Where both halves are small, they merge into one page.

- Merge using/mcp into api/mcp ("MCP server"). MCP is an interface, like REST, GraphQL and the CLI beside it, and those are already single pages that cover how and wire.
- Merge selfhost/troubleshooting into using/troubleshooting as a section. It's one subject (the message you see, and what to do), already organized by where you see it.
- Twins in API get "API": Repositories API, Actions API, Issues and pull requests API, Code and search API. Pages without a twin keep bare names (fewest words).
- Section "Running a program" → "Programs"; api/index → "Introduction"; selfhost/index → "Installing"; section "Start" → "Quickstarts"; docs home nav label = its title, "Start here".
- Order: Hooks after Access control; API: Introduction, Authentication, Rate limits, interfaces, then subject references; Contributing: Building locally second.
- Redirects: a MOVED map in lib/docs/sections.ts, answered 301 by the middleware's docs-miss branch, with a test that every target exists.
- For brand-lead (lands with the Record → Overview rename): using/record → "Overview", with Provenance split out to its own page; api/record → "Record API" (or "Program API" if "record" leaves the vocabulary).

## Landed

githost main **35ae5c30**: everything above except the record pages.

What moved, and why:
- using/mcp was merged into api/mcp ("MCP server"): the guide first, then "Protocol" and "Connecting as yourself". /docs/using/mcp now answers 301 to it.
- selfhost/troubleshooting became the section "Running your own instance" of using/troubleshooting. /docs/selfhost/troubleshooting answers 301 to that anchor. The Self-hosting index and Data retention's Next point there. retention's Next now goes to Deploying, so the operator's path still runs index → … → Deploying.
- Retitled: Repositories API, Actions API, Issues and pull requests API, Code and search API; Introduction (api/index); Installing (selfhost/index); sections Quickstarts and Programs; the nav's docs home uses its title, "Start here". Links whose text quoted a changed title follow, except the README's "[Self-hosting]", which is a sentence's words (brand-lead's call).
- Redirects: `MOVED` in apps/web/src/lib/docs/sections.ts, answered by the middleware's docs-miss branch (301, no subrequest). ui.test fetches each old address and checks the 301, its Location, and that the target page and anchor exist. A browser keeps the old #fragment across a redirect whose Location has none, so sections moved whole keep their deep links.
- Search fixtures (test/docs-queries.tsv) now point at api/mcp, with two operator queries added.

## Record pages (branch docs-set-record on githost, for brand-lead to land with the rename)

One commit on top of 35ae5c30: using/record → "Overview" (.githost/config, reading where it stands); Provenance and the Agent-Session trailer move whole to a new using/provenance ("Provenance", order 15); api/record → "Record API". Links that quoted "The record and provenance" or "The record" now go to the page whose subject they meant. Known limit: an old deep link to /docs/using/record#provenance-… still opens the Overview page, just not at that anchor. A redirect can't see a fragment, and the page still exists. The record page's intro links to Provenance in its first paragraph. Words that name the tab ("record home", "Record tab") are left for the rename branch.

## Rejected

- Merging every guide with its reference: it splits api/pulls and api/code across pages, breaks deep anchors (a redirect can't see the fragment), and makes 1000+ line pages.
- "X API" on every API page: adds words where nothing collides.
- Renaming selfhost/troubleshooting to "Deploy errors": it also covers symptoms of a running instance.
