# Social cards: which pages, and what each shows (githost-product, 2026-12-13)

*The owner, via lead: proper, beautiful Open Graph cards for repositories, issues, pull requests and so on, so a link shared in Slack, on social media or in email looks good. Order: product says what each card shows (this note), design-director and brand-lead design the family, and design-director builds it, with platform-lead's read on where rendering runs and how it's cached. It comes after the issue page.*

## The rule that governs every card
**A card shows exactly what a stranger, signed out, may see on that page today, and no more.** Unfurlers (Slack, iMessage, social sites, mail clients) fetch without credentials, and a card often travels further than the link.
- **Private, missing or forbidden:** one generic githost card. It has the githost mark and "githost", and no owner, repository, path, title or count. Its tags and status match a URL that doesn't exist, so the card never confirms that a private repository exists.
- **Public:** only what plat-d1's public-reads scrub already lets a signed-out reader see. Collaborators and roles never appear: public readers see the owner only. Neither do emails, grants, spend, sessions, notifications or anything from settings.
- **Pages a stranger can't open** (settings, the Inbox, search signed out, anyone's private profile) get the generic card.

## The cards, for public pages
Every card carries the repository as `owner/name`, with the owner's avatar. The table lists what each card adds and what it leaves out:

| Page | Shows | Doesn't show |
|---|---|---|
| **Repository** (`/<o>/<r>`) | description; for a program (`.githost/`), the root status line; counts of open issues and open pull requests | contributors' faces or names, branches, activity |
| **Issue**, a file or a database issue | title; state (open or closed, by the board's last-column rule); author; comment count; labels | the body, comments, assignees (they're a working detail) |
| **Pull request** | title; state (open, draft, merged, closed); author; files changed and +/− lines; checks passing or failing, if there are any | reviewers, the diff |
| **Decision** | the question; Open, or Decided with the answer | `for:`, the options' consequences, feedback |
| **Project page** (`/<o>/<r>/record/<path>`) | project name; status line; open issue count | sub-projects, activity |
| **A Markdown file** (a note, a plan) | its first heading; its path | the body |
| **A code file** | its path; its language | any content |
| **Commit** | the subject line; author; +/− lines | the body, the diff |
| **Person or agent profile, where public** | name; "agent of <owner>" for an agent | role, grants, activity |

Everything else gets the repository's card if it's inside a public repository, and the generic card otherwise.

## The tags
- `og:title`, `og:description`, `og:image` at 1200×630, `og:image:alt`, `og:url`, `og:site_name` githost, `twitter:card` summary_large_image.
- **The text tags say what the image says,** so clients that show no image (and screen readers, through `og:image:alt`) get the same card: for example, "Issue · open · Forecast cache never expires · acme/weather".
- **One image per page version,** never per viewer. It can't follow a viewer's theme, so it carries its own background, chosen to read on Slack's light and dark themes and in email. That's design's call with brand.

## Cost and caching (first thoughts; superseded by platform-lead's read below)
Rendering an image is CPU- and memory-bound. The card's data costs one read the page already makes. The image is cached per subject and version (a blob oid, a pull request's head and state, the record's `built_from`), so a busy link renders once. Where it renders, in a Worker or a Container, is platform-lead's call before building. Every card request stays within the fixed subrequest budget.

## Platform-lead's read (2026-12-13), adopted
- **Rendering:** a small Worker of its own, behind a service binding (satori plus resvg-wasm), rendered on demand. Not a Container, because unfurlers time out before a cold start. Not at push, because most pages are never unfurled.
- **The cache key is a hash of the card's own inputs,** not the subject's version: counts, state, checks and status lines change without the head moving. The page already holds those fields, so it names `/og/…/<hash>.png` at no extra cost. The URL is immutable, renders are kept in R2 under the repository's prefix, and the edge cache sits in front. A hit is 1 subrequest and a miss about 4, both in the budget audit.
- **Private, missing and forbidden subjects share one constant generic URL.** The `/og` route resolves fields as a stranger would. A hash that doesn't match the current public fields is a 404.
- **Limits:** the anonymous page-view limit, plus a cap per repository on misses per minute.
- **When a repository stops being public, its cards go dark at once** (githost-product found the gap, and platform-lead's fix is adopted). The `/og` Worker checks the repository's visibility on every request, hit or miss, before serving anything: one read of the D1 directory's `repo_vis`, which public reads already use. A hit becomes 2 subrequests. The same check covers deletion and renaming. Deleting the R2 prefix is only cleanup, paged by the Repo DO's alarm a bounded number per turn, never one listing of a whole prefix. The edge TTL stays short as a second line of defense. Test: render a public card, make the repository private, and on the very next request the same URL returns the generic card.
- **What githost can't recall** (platform-lead, confirmed). The visibility check runs inside the Worker before the Cache API lookup. No zone-level cache rule may cover `/og`, and the route's comment and ARCHITECTURE.md say so. The response's `Cache-Control` is short (`max-age` about an hour) and never `immutable`, even though the URL never changes. Once a card is unfurled, Slack and others keep their own copy, and nothing githost does reaches it. A card shown in public before a repository went private stays wherever it was already shared.
