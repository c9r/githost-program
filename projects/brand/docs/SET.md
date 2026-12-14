# The docs as a set

docs-set, 2026-12-13. Read githost's docs as a newcomer would, starting from /docs and its nav, built from origin/main after the retitling (ddc47a0f).

## What I found

- Duplicate names: "MCP server" (using/mcp, api/mcp), "Troubleshooting" (using/, selfhost/), "Actions" (using/ci, api/ci), "Repositories" (using/, api/).
- Same subject without a visible difference: Issues and Pull requests vs "Issues and pull requests" (api); Search vs "Code and search" (api); the record (using/, api/).
- Names that stand for two levels: section "Running a program" and its page "Running a program"; "API" and "API"; "Self-hosting" and "Self-hosting".
- The docs home is "Overview" in the nav but "Start here" as its h1. Overview is about to become the repository tab's name.
- No redirect mechanism for /docs exists. The pages are prerendered, so a missing one reaches the web Worker's middleware, which renders the docs 404.

## Proposed structure (sent to brand-lead, awaiting answer)

The rule: the API section stays the reference for what goes over the wire. A guide and a reference on one subject stay separate pages when the reference is large or covers several subjects. The title then shows which page is which ("X API"). Where both halves are small, they merge into one page.

- Merge using/mcp into api/mcp ("MCP server"). MCP is an interface, like REST, GraphQL and the CLI beside it, and those are already single pages that cover how and wire.
- Merge selfhost/troubleshooting into using/troubleshooting as a section. It's one subject (the message you see, and what to do), already organized by where you see it.
- Twins in API get "API": Repositories API, Actions API, Issues and pull requests API, Code and search API. Pages without a twin keep bare names (fewest words).
- Section "Running a program" → "Programs"; api/index → "Introduction"; selfhost/index → "Installing"; section "Start" → "Quickstarts"; docs home nav label = its title, "Start here".
- Order: Hooks after Access control; API: Introduction, Authentication, Rate limits, interfaces, then subject references; Contributing: Building locally second.
- Redirects: a MOVED map in lib/docs/sections.ts, answered 301 by the middleware's docs-miss branch, with a test that every target exists.
- For brand-lead (lands with the Record → Overview rename): using/record → "Overview", with Provenance split out to its own page; api/record → "Record API" (or "Program API" if "record" leaves the vocabulary).

## Rejected

- Merging every guide with its reference: it splits api/pulls and api/code across pages, breaks deep anchors (a redirect can't see the fragment), and makes 1000+ line pages.
- "X API" on every API page: adds words where nothing collides.
- Renaming selfhost/troubleshooting to "Deploy errors": it also covers symptoms of a running instance.
