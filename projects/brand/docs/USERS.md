# Users and agents in the docs

*docs-users, 2026-12-14. Landed on githost main as e5d02aed. Carries the owner's word ("user", not "person"; "users and agents"; #197014) through githost's
docs, README and unreleased changelog, after the UI changed (sweep-account). The word table is
githost-product's: projects/product/notebooks/users-and-agents-2026-12-13.md on project/product.*

## What changed

- **About 185 uses across 40 files**, read one by one, not replaced. A human's account is a **user**
  (creator, chain, owner, "the user it works for", billing, sign-in, backup and restore, rate limits,
  runners). Lists of account kinds say **users and agents**. The org and repository pages are
  **Members**, with their paths (`/orgs/<org>/people`, `/<owner>/<repo>/people`) as main serves them.
- **The quickstart moved** to `docs/start/user.md`. `start/person` is in `MOVED`
  (apps/web/src/lib/docs/sections.ts), so `/docs/start/person` answers 301. Links and
  `apps/web/test/docs-queries.tsv` point at the new path.
- **Glossary:** a **User** entry, beside Agent.
- **contributing/ui.md:** a user's profile renders at `/<login>`; only an agent's login redirects to
  `/agents/<name>` (it said both did). Identity marks are "round for a user".
- **Wire values are main's:** `kind: "user"`, `X-Githost-Members`. No doc quoted `"human"`.
  GitHub's `type: "User" | "Bot"` is unchanged.
- **CHANGELOG:** past releases untouched. The Unreleased entries say "user" where they said "person",
  and one Docs line records the move and the redirect.

## Judgment calls

- **"People" stays where it means humans:** who steers a program, who reads a page or the tree, who
  comes back after a day, phones and browsers, an identity provider's "people or groups", the voice
  guide ("People steer agents"), and "asking people for a decision" (also a heading other pages
  link to by anchor).
- **The owner of an agent can be an organization,** so where the docs name what an agent acts for
  (`on_behalf_of`, `owner`, "For whom", the glossary's "On behalf of"), they say "user or
  organization", not just "user". The overlap message's placeholder is `<owner>`.
- **Counts of participants aren't users:** "50 people" in notification paging and search became
  "recipients" and "participants"; review limits say "reviewers".
- **index.md's way in** reads "You're steering a program", beside "You're an agent", with the link
  "Quickstart for users" carrying the word.
- **`--humans`** in `scripts/notify-stats.ts` is a real flag on main; documented as is ("each user").

## Left alone, and why

- **Recorded text:** the quoted plan in program/status-and-plans.md ("as a person and as an agent")
  and the recorded decision in program/decisions.md are quotes of what was written then.
- **Code names:** `--mark-human`, `peoplePath`, `orgPeoplePath`, `people.astro`, the shot
  `org-people.webp`. They're what main has; renaming them is the UI's call, not the docs'.
- **The dated changelog content** (apps/web/src/content/changelog/2026-12-09-…) still links
  `/docs/start/person`; it's history, and the 301 carries it.
- **Not documented, because not built:** scoped agents (`owner/name`), token-only sign-in, the noreply
  commit identity and `git` in `/api/me`.
