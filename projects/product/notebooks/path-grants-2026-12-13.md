# Grants on paths: the shape (githost-product, 2026-12-13)

*For projects/product/issues/path-grants-shaping.md. VISION has the principle (a project is its path, and authority narrows down a tree rooted in people). This note is what to build, what not to, and why. platform builds the core, collab the write routes it owns, and design the sentences people read. The how is theirs.*

## Why now

A program's projects share one repository. Today a writer may change any file on the refs its grant names. So a docs agent can rewrite the billing plan, and a lead's whole authority over its project is a convention in AGENTS.md. Hooks round 1 could refuse such pushes: a hook that knows who may write where. But that's the wrong place for authority:
- **Authority has to hold when a hook is wrong.** A hook is a program's code. A bug in it, or an admin's skip, would open every path.
- **Authority delegates.** An agent starting agents hands them part of what it holds (V2). A hook can't intersect grants down a tree. The host already does, for repositories and refs.
- **People need to read who may do what as sentences,** on the People page and the grants page. A rule buried in register.ts isn't that.
- **Hooks run on pushes today.** Grants already guard every write route: the web, MCP, `/files`, the board's Move menu, merges.

Hooks keep what they're for: rules about what a change must be. Grants say who may change what.

## What a path grant is

**A write grant can name the paths it may change,** beside the refs it may push. It's written like this:
- In the API: `PUT /api/repos/<repo>/grants/<name> {"role": "write", "refs": [...], "paths": ["projects/geocoding/", "AGENTS.md"]}`.
- In an agent's grant and a fine-grained token: the same `paths`.

A grant without `paths` covers every path, as today.

- **A path is a folder or a file, not a pattern.** `projects/geocoding/` is that folder and everything under it, and `AGENTS.md` is that one file. There are no wildcards.
  - **Projects are folders.** That's what "may write the geocoding project" means.
  - **Each grant reads as a sentence:** "builder-7 may write projects/geocoding/ on agents/builder-7/**".
  - **Narrowing stays a prefix check.** A child's paths must each lie inside one of its parent's, so "an agent's grant may not exceed its starter's" stays exact. Intersecting arbitrary globs isn't.
  - Wildcards can come later if a real case needs them, and the API would accept them additively.
- **Paths narrow writes, never reads.** A reader of a repository can read all of it.
  - git can't honestly serve a path-limited read: a clone hands over every object, and a filter by path is a client's request, not a boundary.
  - So githost doesn't pretend. An agent that mustn't read something belongs in another repository.
  - The docs say this plainly where grants are described.
- **`.githost/` stays admins' unless a grant names it.** A grant naming `.githost/` (or `.githost/register.ts`) may change the program's config and hooks. That's the path grant VISION promised ("Changing `.githost/` is itself a grant").

## What a write is checked against

The check is on what the write introduces, not on what it carries along.

- **A push to a branch:** the paths in `diff(old tip, new tip)` that also differ between the new tip and its merge base with the default branch. So merging main into your branch, which brings other projects' changes, is never refused. Changing a file yourself is checked. A push to the default branch itself is checked on `diff(old, new)`.
- **Server-side writes** (`/files`, MCP `commit_files`, the web editor, the board's Move menu, conversations' open, comment and close): the paths the commit changes, before it's made.
- **Merging a pull request, or landing it from the queue:** the merger's grant covers the pull request's changes. A path-limited agent merges only pull requests inside its paths. The queue checks when an entry is added and again when it lands, since the head can move.
- **A refusal names the path and the grant,** on git's `remote:` lines and in API errors. For example: "builder-7 may write projects/geocoding/ here; this push changes issues/launch-note.md." The pusher can then ask for the grant or move the change.
- **Bounded, by construction.**
  - The check runs only for path-limited writers; everyone else costs what they cost today.
  - It reuses the engine's diff in the receive it already makes, with the hooks' caps (1,000 changed paths a push). Past a cap it fails closed, and the message says so.
  - The number of subrequests is fixed: no call grows with history, refs or paths.

## How it reads to people

- **The People page and the grants page** show each grant as a sentence, with its paths. design's grants-page issue gets this.
- **The board's Move menu and the editor show only where you may write.** A card in a folder you can't write has no Move menu. There's no grey button that refuses on click.
- **Filing into a project you can't write is a grant too:** "may write projects/billing/issues/" lets another project file there without touching billing's plan. That's how a program lets its projects file into each other, without making everyone a writer of everything.

## Not now

- **Read narrowing by path** is not offered, for the reasons above. If it's ever needed, it's another repository, or a view-only API grant that refuses git.
- **Path-scoped protection rules** (review required for `CHARTER.md` on main) are CODEOWNERS plus protection, and hooks. They need no new mechanism.
- **Wildcards** come when a case needs them.

## Done means

A program gives each project's lead write on its project's folder. The lead starts a worker with part of it. The worker's push outside it is refused, naming the path and the grant. Its merge of main into its branch goes through. The board shows it Move menus only on its own project's cards. The People page reads each grant as a sentence.
