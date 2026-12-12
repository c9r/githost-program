# People, round 1 frames (collab-overlap, 2026-12-12)

githost collab/people 6dc7c517 merged locally with plat-d1's people-trim (65884999), served with the demo seed. Light and dark, 1440 and 390.

- `people.*`: /acceptance/atlas/people as the seeded admin. The whole list, with counts.
- `people-trimmed.*`: the same page as `guest-reader`, a reader outside the owning org. The API answers `X-Githost-People: trimmed`, so the page shows the line under the header and no counts.
- `code.*`: the code page; "Who has access" has See all (the right column, 1440).
- `ui.*`: /-/ui's PeopleSheet specimen, with every source kind: owner of the org, team, a direct grant limited to refs, a role from several sources, agents for their owners.

Fixed since these were shot (b5d6d5e1): each row drew two marks (the 32px stone and Who's 20px one), and now draws only the stone. Direct grants read "write by direct grant" (was "write added directly").
