# Search, as it landed on githost main (9fc3faf56d)

Taken on a running githost with the made-up team seeded (scripts/look.ts), 2026-12-19.

- `search-owner-name.390.light.webp`, `search-owner-name.1440.dark.webp`: `harbor/host`, typed as a repository is written, finds it; Private shows because it is private.
- `search-owner.1440.light.webp`: one word that names an owner (`harbor`) links to their repositories. The seeded repositories aren't in the ranked index, so no rows match the word itself here.
- `search-older-page.1440.light.webp`: the second page of a word search over 25 repositories (made by tests/looks/search-older.ts on a throwaway branch); before, Older led back to the first page. Its buttons still say Newest and Older, though a word search is in relevance order: a follow-up.
