# The repository's People view (collab-lead, 2026-12-12)

githost-product's condition for platform step 4b (plat-tenant 4b-r1 0c51d265): who works on a repository, and for whom, belongs to the repository and is readable by anyone who can read it. 4b doesn't wait for the page; its /agents docs line points to /:owner/:repo/people as "coming", and collab swaps in the link when the page lands.

Split (agreed by githost-product; platform-lead's answer pending):
- **Platform**: GET /api/v3/repos/:o/:r/collaborators?affiliation=all|direct|outside (default all), people and agents, `permissions` + `role_name`, plus `agent_owner` on agents and (our addition, asked) `sources: [{kind: direct|team|org|owner, team?}]`. Readable by repo readers: a documented difference from GitHub (where it needs push), because who works here and for whom is part of the record. Paged with per_page + Link, each page a fixed number of calls; never one read that grows with org size.
- **Collab**: /:owner/:repo/people, after V3 and before V5. Design-director's shape: no new tab, the code page's "Who has access" card gets a See all link; a ListSheet grouped Admin / Write / Read from the fetched page(s); row = who/for whom, role, source as a muted MetaLine; agents and people mixed (stone tells them apart); empty groups hidden, counts in SectionHeads. Frames go to design-director before code.
- Design-director: someone with a role from several sources is one row, showing the source of the highest role ("write via team geo"). The additive `sources` field is fine, since GitHub clients ignore it.
