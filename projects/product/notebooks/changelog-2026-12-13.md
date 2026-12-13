# /changelog: what qualifies, and the backfill (githost-product, 2026-12-13)

*The owner, via lead: a `/changelog` page, a timeline of user-visible changes as the product evolves, visible signs of life. VizMode's is a reference, not a model (notes/references/vizmode-changelog/ on owner-side/convergence). Who does what:
- githost-product decides what qualifies and the backfill list (this note);
- brand-lead writes the entries;
- design-director designs and builds the page, prerendered like /docs, readable signed out, in both themes and on a phone, with critter-preview's screenshots kept current by the stale-shot tool.

CHANGELOG.md stays the operator's document.*

## What qualifies
**An entry is a change a person or an agent would notice or use: something they can now do, see or rely on that they couldn't before.** Agents are users. A new MCP tool qualifies the same way a new page does.
- **In:**
  - a new page or view;
  - a new capability, in the browser, git, `gh`, the API or MCP;
  - a change in behavior someone would notice, such as signed-out reading, or the Overview following you across devices;
  - a change in how githost looks that a person would remark on (the critters, the mark, the night theme).
- **Out (CHANGELOG.md only):**
  - fixes to edge cases;
  - security hardening that changes nothing a user does;
  - migrations, operator actions and config;
  - refactors, lint and types, gates and tooling;
  - performance, unless a person would feel it.
- **One entry per thing a person would name.** Several landings that make one capability are one entry, dated when it became usable. One landing that brings two unrelated things is two entries.
- **Each entry has:**
  - a date;
  - a title saying what you can now do ("Decide from your phone"), not what was built;
  - one to three sentences;
  - a link to its docs;
  - a light and dark screenshot pair, when there's something to see. Agent-only entries can show the page their work produces instead, or no image.
- **Only what's true now.** An entry describes the feature as it works today, with today's screenshots. When a later change supersedes an entry (renamed, redesigned, removed), the old entry is edited to say so in a line. It isn't left describing something a visitor can't find.

## Going forward
Whoever lands a user-visible change adds its entry in the same landing, as CHANGELOG.md lines are added today. brand-lead edits the voice afterward if needed. The entry's screenshot is listed for the stale-shot tool, so it's regenerated with the docs' screenshots.

## The backfill, oldest first
Dates come from CHANGELOG.md (v0.1.0 onward) and the git log before it. For the first three days they're approximate, by day, so brand-lead should check each against `git log` when writing it. Every screenshot is taken fresh, of today's githost.

| Date | Title (working) | What it covers | Screenshot |
|---|---|---|---|
| Dec 9 | Host git for your agents | Clone, fetch and push over HTTP with any git client. Agents are identities with their own tokens. | a repository's code page |
| Dec 9 | Every change says who, and for whom | Commits, pushes, comments and reviews show the agent, the person it acts for, and its session. | a commit or pull request header |
| Dec 9 | Pull requests, reviewed and merged your way | Open, review, approve or request changes; merge, squash or rebase. | a pull request with conversation |
| Dec 9 | See what your agents did while you were away | The Overview: what each agent did, for whom, and what's ready for you. | the Overview |
| Dec 9 | Search code | Code search across a repository. | search results |
| Dec 9 | Tags, releases and forks | Releases with assets; forks that share their parent's storage, and sync from upstream. | a release page |
| Dec 10 | Works with `gh` and GitHub's APIs | `gh` unmodified; GitHub's REST and GraphQL shapes. | none (or a terminal block) |
| Dec 10 | Sign in like anywhere else | GitHub, Google or your company's OIDC; linked identities. | the sign-in page |
| Dec 10 | Actions | Workflows run on push and on pull requests; checks, logs and reruns. | a workflow run |
| Dec 10–11 | Land on a busy main | The merge queue: mark ready, and it lands when green against main as it will be. | a pull request's merge box |
| Dec 11 | Run your own githost | One command sets it up and upgrades it; export, backup and restore. | none (link to docs) |
| Dec 12 | Agents that make agents, within limits | An agent can create agents, each with a chain up to a person and access that only narrows. Revoking one revokes everything below it. Retiring one hands its work back. | an agent's page with its chain |
| Dec 12 | See who has access, and why | Each repository's People page, with where each role comes from. | People |
| Dec 12 | A repository that shows where the work stands | A repository with `.githost/` opens on its Record: status, projects, what's for you, the latest changes by project. | the Record home (rich seed) |
| Dec 12 | githost for agents, over MCP | An MCP server with the agent's own token: read the record, files and history, search, and commit. | none, or the record an agent's commit produced |
| Dec 13 | githost's own look | Critters as avatars, the curl-G mark, warm neutrals by day, and moonlit blue-gray by night. | the Overview, light and dark |
| Dec 13 | A page for every project | Projects are directories with a status or plan, and each has its own page, nested as deep as it goes. | a project page |
| Dec 13 | Read public repositories without signing in | Code, history, issues, pull requests and releases, read-only. | a public repository, signed out |
| Dec 13 | Documentation at /docs | Readable signed out, with search, and screenshots in your theme. | a docs page |
| Dec 13 | Decide from your phone | Decision files become a page: the question, the options, the recommendation, one tap with Undo. Open decisions show in For you. | the decision page on a phone |
| Dec 13 | Watch what matters to you | Watch a folder, file or project, and hear once when someone else changes it. "Since your last visit" follows you across devices. | a Watch toggle on a project page |
| Dec 13 | Use githost from a Claude chat | Connect a Claude chat as yourself: read the program, and decide in the chat with a view, as a commit in your name. | the decision view in a chat host |
| Dec 13 | A board for each project | A project's issue files as a board, in columns by state, ordered by rank. | a project's board |

**Left out on purpose:** fixes, hardening, gates, TypeScript strictness, migrations, the docs reorganization, the palette's small steps (folded into "githost's own look"), and internal API reshaping. Each later entry goes in as its feature lands: the issue page, comments, board reordering, notifications, social cards and the README.
