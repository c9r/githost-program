# Account pages (design-pages)

*design-pages, 2026-12-11. githost branch `proposal/design-director/pages`, from main a9d689d3 with
pr-type's `proposal/design-director/lists` merged in (land-2 lands first, and its list pieces are
reused here). Judged whole at 1x beside main's Overview and PR page (`../land-1/frames/`), light
and dark, by PLAN.md "What githost is for".*

How the frames were taken: a held host (serve on a fixed port and state dir, seeded once with
`SEED_NOW=2026-12-01T12:00Z`, restarted after each change), shot with `scripts/ui-shots.mjs --base
--seed`, viewer rhea (the seeded admin). Relative times read "10 d ago" because the browser's clock
is today's, not SEED_NOW; the gate normalizes that, these frames don't.

## Group 1: notifications, activity, agents, profiles and orgs, repositories

Frames: `frames/group-1/` (after; light and dark at 1440 and 390 for the six main pages, light 1440
for the rest), `frames/group-1/before/` (main as it was).

### The feed, everywhere (`islands/ActivityFeed.tsx`, `lib/feedrows.ts`)
Activity, an agent's or person's page and Repositories' "Lately" all show the same feed, and it was
main's weakest piece: every event an equal row, half of them bookkeeping, "review 14" where every
other page says pull request, raw markdown in excerpts, "Pause updates" on the sheet's top edge.
- **One grammar with the Overview's "What the agents did"**: the mark in a 24px gutter, the name at
  500 with "for ines" after it, the act as a sentence at 14px, what someone wrote in their words at
  reading color behind a rule (never muted: it's what they wrote), then a meta line with the commit
  and the session (provenance from the push, shown as "session · claude.ai", never fetched).
- **Bookkeeping folds into the act it belongs to.** A pull request's own ref (`refs/reviews/<n>`)
  moving as it's opened or revised folds into "opened ‹title› #15 · into main at e2be560b"; a
  branch moved by a merge folds into "merged pull request #14 into main · squash as 05a35cd0". The
  rows left are things someone did. Unmatched bookkeeping still shows (nothing is hidden, only
  folded).
- **Words, not machinery**: "released v1.0.0", "created branch fix/negative-lon", "pushed to
  agents/builder-7/init 13 times" (the run, with each update behind a disclosure), "pull request
  #11" for "review 11". Comment excerpts drop fenced code to "(suggested change)" or "(code)".
- **Live is a quiet sheet head**: the dot and "Live: new events appear at the top" on `--bg-subtle`,
  Pause as a muted invisible button at its right (it was clay, on the ground).
- Without `live` the feed renders once on the server and ships no script (Repositories' Lately and
  /-/ui use it so); EventItem.astro is gone, since two implementations of one feed had drifted.

### Activity
The feed is the subject; beside it at ≥1012px, **Who acted** (each identity in the loaded events,
with "for ines" and a count, most active first) and **Where** (repositories by count). Both come from
the 50 events the page already loads: no new calls, ceiling 3 unchanged. A person opening Activity
wants "what happened, and who's been busy"; the column answers the second at a glance and is a way
into an agent's page. On a phone it follows the feed.

### Agents and people (/agents)
Was a two-column table with role chips repeated per repository. Now one sheet per group, a row per
identity: the 32px mark, the name at reading size, labels (administrator, revoked), and what it may
touch said in words, grouped by what the access allows: "Writes atlas, ledger · Reads notes". That
is the question a person brings to this page (which agents can change what), and it reads in one
line where the table took a row of chips. Revoked agents sort last with a faded mark and "No token
works until it's restored". The header line counts them: "10 agents (3 revoked) and 3 people…".
`agent_owner` isn't on `/agents` items, so "for ines" isn't on these rows (it would cost a call per
agent); the agent's own page has it.

### An agent's or person's page (ProfileLayout + agents/[name])
- The identity is a **sheet** (it sat on the ground): a 64px mark, the name, "for ines" (provenance,
  as everywhere; not shown for the built-in `acceptance`, which says nothing), the kind, facts.
- Big agent tiles were rounded like app icons: `.mark` corners are now `min(size/10, 4px)`, so
  20px marks are unchanged and big ones are square. Org marks take their own identity hue (they
  were all one saturated violet), with a softer corner.
- Overview tab: **Recent work** as a strip of figures on one sheet ("25 ref updates · 5 pull
  requests opened · 2 comments", worded as the rest of githost says it), the feed without the
  repeated name, and **Credentials** as a sheet of rows (what it is and does, its button at the
  right), the Danger-zone pattern; the Confirm replaces the rows in place. Your own page says "You
  authenticate…".
- Repositories tab: rows with the repository icon, the name at reading size and "Writes / Reads".

### Repositories (/repos)
Main's table broke at 1440 (the long name wrapped a word per line, the last column ran off the
sheet). Now a sheet of rows like the Overview's: name at 15/500 with "you: admin"; under it who
pushed last, where and when ("rhea-scout pushed to main · 10 d ago · default main · 11 refs");
at the right "6 open pull requests" with the open icon, or a quiet "No open pull requests". Lately
(8 events) moved to a 24rem column beside it: the page is about the repositories. The last
pusher's kind comes from the recent events when they know it (a person keeps a round mark).

### Notifications
GitHub's own structure, which people know: the views (Unread with its count, Participating, All)
and the repositories in a quiet side list, the current one on the selected fill (no clay block);
a scrolling row of chips on a phone. Each repository is a sheet with its name in the head. A row:
the kind's icon, the title at reading size, then "Issue #6 · mentioned · builder-7 · 10 d ago".
**Unread** is a 3px clay bar at the row's edge and a clay icon, with the title at 500; read rows
drop to 400 (not muted: it's what someone wrote). The reason is a word in the meta line, not a clay
chip. Mark as read and Done are muted until hovered. The post-action Flash has room above the list
(it sat flush).

### Organizations
They inherit the profile sheet. People and Your organizations are rows like the Agents list (mark,
name at reading size, "Owner" / "You're an owner · People").

### Shared changes (told pr-type)
- `.mark` corner radius (`components.css`): unchanged up to 40px, capped at 4px above; `.mark.org`
  per-name hue (no longer `--mark-org`).
- `content.css`: new `.feed`/`.fe-*` rules for the feed. The old `.event` rules stay (the Overview's
  agent rows still use the class).
- `components/EventItem.astro` removed (its only users were /repos and /-/ui).

### Checks
tsc clean; tests/web: see the report message. Each page's calls are unchanged (Activity 3, Repos
4, Agents 3, agent page 5, Notifications 4).

## Group 2: search, sign-in, error pages, new repository (githost beaed3c0)

Frames: `frames/group-2/` (after), `frames/group-2/before/`. Search's frames are from before the
heading fix (the count is now an h2; looks the same).

### Search
- **The question first.** One wide field (40px, the search icon inside, a placeholder showing a
  qualifier for the kind), the Search button beside it, and the qualifiers it understands under it.
  The visible label says which kind ("Search issues").
- **Results on one sheet**, the kinds as tabs in its head as a list's states are (quiet words,
  clay underline on the current), the count at the head's right ("10 issues and pull requests",
  "page 1 of 3"). Notes (can't search that, not indexed yet, incomplete) sit inside the sheet,
  under the head, so they belong to the results they qualify.
- **Code**: each file a section, "atlas / src/geocode.ts" with the path in mono at 500 and the
  language at the right, the matching lines sunk below on `--bg-inset`. Each region is labelled
  with repository and path (two results for one README tripped axe's landmark-unique before).
- **Repositories and commits**: rows with an icon in the gutter, the name or subject at reading
  size, the description or body (clamped), then a meta line. **Issues and pull requests** use
  pr-type's ListRow, so a search result reads exactly like the list it comes from.
- No query yet: a quiet empty state in the sheet saying what will be searched.
- The breadcrumb "Search" above the h1 "Search" said nothing; dropped (and on New repository).

### Sign-in
A centred sheet in a narrow column: "Sign in to githost" and the one-line purpose above it, Name and
Token, a full-width primary, and the note about sessions and agents under the sheet. The header
already carries the brand. The form is a sheet so sh-signin's provider buttons and its
/signin/username, /signin/refused and /claim pages can be the same sheet with other content.

### 404, 429, 500 (`components/ErrorState.astro`)
One calm sheet: an icon on a neutral disc, the status in small mono, the heading, what happened in
reading-size words, then the ways on (Overview as the primary, Repositories). Nothing is red but a
500's message (in a sunk block with a danger rule). 429 keeps its timing and API pointer. 429 and
500 can't be reached by URL (429 is the middleware's rewrite, 500 a thrown error); they were checked
by build and type only, not shot.

### New repository
The form on a sheet: Owner / name on one line (name in mono: it's part of a URL), description,
visibility as two bordered choices with an icon and a sentence each (the chosen one on the subtle
fill with an ink edge), Create in the sheet's foot. Beside it, **Then**: push to it; give agents and
people access in Settings › Access (an agent can be limited to `agents/builder-7/*`); protect
`main` in Settings › Branches, "this repository's own policy". A form that ends in a dead end
teaches nothing; three steps say how a repository becomes useful to agents.

## Group 3: settings (githost e47ecfce; merged with main at ddb64a99)
Frames: `frames/group-3/` (before: `frames/group-3/before/`). design-pages, 2026-12-11.

### The settings pattern (`styles/components.css`, "Settings sheets")
Every settings page is the same three things, so a person learns it once: an **h2 above a sheet**;
the sheet is either a **form** (`.set-body`, its action in `.set-foot` on the subtle fill, with an
optional note at left) or **rows** (`.set-rows`/`.set-row`: what it is and does on the left, its
control on the right). Rows about someone or something carry a 32px identity (`.set-who`: the
IdentityMark, or `.set-icon` for a team, token or rule), the name in ink 500 (`.set-name`, no
underline until hover: it's a row title, as in lists) and its kind in subtle (`.set-kind`: agent,
person, team). A sheet with nothing in it says so in one muted line (`.set-empty`), not a
Blankslate: the h2 already says what would be there. An add form at the foot of a list
(`.set-add`: login, role, Add) sits on the subtle fill, so adding reads as part of the list. The
**Danger zone** is the same sheet with a danger edge. On a phone, rows stack and their controls line
up under the name, not under the mark.

**Confirm opens at its row.** Revoke, Remove, Delete and Restore used to open a dialog at the top of
the page, away from the row that asked. Now the Confirm replaces that row's buttons and opens under
it, inside the sheet (flush: a top rule, no second border or shadow), with its danger head. What
you're confirming is right above what you clicked. Confirm.astro's markup changed to head
(icon + title on the danger tint, or subtle when `neutral`) + body (reading-size text, fields,
actions). Confirm isn't used on pr-type's pages; told them anyway.

### Repository: General, Access, Branches
- **General**: Repository (the facts, with the clone URL), About (the form), Danger zone (Change
  visibility and Delete as rows, each with what it does in a sentence). Acceptance repositories say
  why they can't be deleted instead of hiding the row. Delete still asks for owner/name typed.
- **Access**: identity rows, sorted by role. The role is said in words ("**Write** · pushes to any
  ref", "**Write** · limited to `refs/heads/agents/builder-7/*`", "**Read** · clone, fetch,
  comment"), because the ref limit is the point of the page for agents: it's how an agent is kept to
  its branches. The add/change form shows the five roles as radios with what each adds, instead of a
  select whose options hid that. Teams are rows with their own add form at the foot.
- **Branches**: a rule per row: the branch name large in mono, its full pattern and what it means
  ("merge by review only; direct pushes are refused"), the default marked. Read-only, as before, with
  a line saying protection is set through the API (GitHub's branch protection endpoints).
- No delegation/decisions settings page exists; per director, nothing was invented.

### Yours: Profile, Tokens, Agents
- **Profile**: Account (48px mark, name, kind, login in mono, "for <owner>" for an agent,
  "joined <date>"; links to the public profile and Tokens in the foot) and Public profile (the form).
- **Tokens**: the new-token form is one sheet: Name and Expiration side by side, Repository access,
  then **Permissions as a table of rows** (each permission and what it allows, its select at right)
  under a subtle band, and "Never more than you may do." beside Generate. The token list is rows
  with a key mark: name, what it may do and where, expiry and last use; revoked/expired fade.
- **Agents** (`AgentsPanel`, shared with /orgs/:org/agents): rows like the Agents list (32px
  square mark, login, display name, repositories and last push), Tokens and Revoke… at right;
  revoked ones say why and offer Restore…. The head counts "1 active agent, 1 revoked". "New agent"
  form says what's next (a token, then a repository or team).

### Organization settings
Base role as one row (what every member gets, the select and Save at right), People and Teams as
identity rows with add forms at their feet, a chosen team's members and grants below, and Delete
team as its own Danger row. Headings are h2 now (they were h3 under an sr-only h2).

### Agents list: the director's notes
Each agent row says whose it is ("for ines") and what it did last ("tagged v1.1.0-rc.1 in atlas
10 d ago"), and "joined November 24, 2026" replaces "since 17 d ago". Last activity comes from one
`events?last=200` call: the ceiling for agents/index.astro goes 3 → 4 (tests/web/budget.mjs,
docs/UI.md), fixed, not growing with data. An agent with nothing in the last 200 events shows only
when it joined.

### Sign-in and sh-signin
sh-signin's flows (signin/1 @ 19e36346) haven't landed on main yet. When they do, I merge main and
restyle them to the director's decisions: monochrome provider marks with "Continue with X", an "or"
divider before name + token, linked identities as set rows, unlink confirmed at its row.

### Checks
tsc clean. Shots: light/dark × 1440/390, screencast frames. The own-repository Delete and
visibility Confirms were shot on a scratch rhea/sandbox (deleted after), since every seeded
repository belongs to acceptance.

### After acceptance (githost c9f65676)
- A row's Remove…/Revoke… is a plain secondary button (Access, Tokens, Agents, org People and
  team members): seven red buttons made the page look alarmed. The red belongs to the Confirm that
  follows (its danger head and "Yes, remove"). Danger zone rows keep their danger outline: the whole
  sheet is about irreversible things.
- Last activity beside "joined November 24, 2026" is spelled out ("10 days ago"): `Time
  format="words"` (lib/format.ts `relativeWords`), new and additive. "10 d ago" stays where it
  sits alone in a dense meta line.
- Links in a set row's meta line (`.set-row-d a`, e.g. "1 repository") are ink with a hairline
  underline, clay on hover; row titles (`.set-name`) are ink.
- General: Default branch only as the About field for those who can change it; the fact row shows
  only to those who can't.
- Pending, once on main: sh-signin's flows (signin/1) and managed/plans' /settings/plan + org Plan
  box (dl facts, a thin neutral usage bar where there's a limit, closing paragraph muted; shoot with
  GITHOST_PLANS set).
- Also pending, once on main: managed-stripe's BillingBox (managed/stripe @ ebad4ec6), under the
  Plan box in Settings → Plan and org settings; only when Stripe is configured
  (`BILLING_HOLD=1 node tests/billing/run.mjs --serve` gives paying, free and org-owner people).
  Offers as set rows with the price stated; Upgrade primary only when there's a single offer.

## Plan: search per repository (on paper; build after plat-search's API is on main)
design-pages, 2026-12-11. Source: project/platform notebooks/reads.md "Amendment: what githost
holds globally" (a49282d9). Code, commit and issue/PR text need `repo:` (≤5), so code search lives on a
repository's pages. Global search keeps repositories, accounts, and the issues and PRs that involve
you.

**1. The header's field, scoped.** On any page inside a repository shell, the field carries a
scope chip ("atlas ×") before the caret, and its placeholder reads "Search atlas". It works
without JS: the chip is a checkbox `repo=acceptance/atlas`, checked, labelled "Search only in
acceptance/atlas". The form still posts to /search, and /search with `repo=` answers 303 to
/:owner/:repo/search?q=…. Unchecking the chip (click, Space, or Backspace in an empty field
through a few lines of inline script) drops the param, so the same form searches all of githost and
the placeholder goes back to "Search or jump to…". It's GitHub's behavior, one form, no island. On a
phone the header's search icon links to the repository's search page inside a repo.

**2. /:owner/:repo/search, in the repository shell** (header and RepoTabs, no tab current, as on
GitHub). Same composition as /search, so the two read as one family:
- The field first (40px, icon, primary Search), with "in acceptance/atlas" stated beside it, and
  a quiet "Search all of githost" link carrying the query.
- One sheet with tabs **Code · Commits · Issues · Pull requests** (SubNav as in lists) and the count
  at right, for the current tab only. Counting every tab would cost a Repo DO call each. The ceiling
  is the shell + repo + 1 search call, fixed.
- Rows reuse /search's: code as one file per hit, with path in mono, the match lines with the term
  marked, and a region labelled "Matches in <path>". Within one repository the path is unique.
  When the query names other repositories (`repo:ledger`, up to 5), the label becomes repo/path and
  the row shows the repository. Commits are .sr-hit rows (message, author with provenance, oid,
  when). Issues and pull requests are pr-type's ListRow, so a hit reads exactly like the list.
- No query yet: what is searched, and three example qualifiers per tab (`path:src/ language:ts`,
  `author:builder-7`, `is:open label:bug`), plus the API form an agent would use, in mono:
  `GET /api/search/code?q=repo:acceptance/atlas+…`.
- Errors in words. The 422 for more than 5 `repo:` says "Search names up to 5 repositories at a
  time." and keeps the query in the field.

**3. Global /search** loses Code and Commits. Its tabs are **Repositories · Accounts · Issues and pull
requests** (the last one: "that involve you", stated in the tab's sub-line; `involves:@me` is
implied). Where a query looks like code (`path:`, `language:`, `extension:`, `repo:` with text,
symbols such as `(` `::` `=>` `.`), or an old link says `type=code`/`commits`, the sheet opens
with one muted note above the results: "Code and commits are searched per repository. Search for
`parseCsv` in **atlas** · **ledger** · **scout-notes**." Each link goes to that repository's search with
the query carried over.

**"Repositories you visited most recently"** has no data today. Recommended: a first-party cookie
`recent-repos` holding the last 5 owner/name opened in a repository shell. Middleware writes it on
repository pages. It costs no subrequest and no storage, and it's per browser, which is what
"visited" means. With no cookie (an agent's first request), it falls back to the repositories the
viewer pushed to most recently, or else omits the links and keeps the sentence. If a cookie is too
much mechanism, the fallback alone is acceptable.

**Accessibility.** The chip is a real checkbox, so it's focusable and its state is announced. Result
regions keep unique labels. The tabs are links with aria-current. Counts sit in the h2 as on /search.

**Scopes, from platform-lead via director.** Scopes are GitHub's: `repo:` (up to 5), or `org:` for
issues and PRs, and `involves:@me` across repositories. An unscoped query answers 422 Validation
Failed with a hint naming them. Where results would be, that hint is **one quiet line, not a
flash**, with the scopes as links that rerun the query. On global /search's Issues and pull
requests tab: "Name a scope to search issues and pull requests: **involving you** · **in routing**
(your orgs) · **in atlas** (recent repositories)." Each link is the same query with
`involves:@me`, `org:routing` or `repo:acceptance/atlas` added. On a repository's search page,
`repo:` is implied, so the line appears only for the 5-repo limit. The global Issues tab defaults to
`involves:@me` (stated in the tab's sub-line), so the hint shows only when someone removes it.

**Decided (design-director, 2026-12-11; sketch accepted at a9a883f).** No cookie. The "recent
repositories" links are the viewer's repositories ordered by their own most recent activity, the order
the Repositories list already uses. It's where you work, not what you glanced at, it needs no new
state, and it leaves no private repository names in a shared browser. The checkbox is the real control;
Backspace-to-remove is only an enhancement. Build when plat-search's API is on main and the slot is
handed over.

**Owner of the API: plat-retain** (not plat-search). S1 changes /search minimally: Code, Commits and
Issues show the 422's "add repo:" hint, and Issues defaults to `involves:@me`. Forks are out of code
search unless `fork:true`/`fork:only`. Involvement queries are global (author:, assignee:,
mentions:, review-requested:, involves:, with @me, a login, or one of your agents). `org:`
metadata queries come later. `incomplete_results: true` while a repository's index is being built →
"atlas is still being indexed; results may be missing" as a muted line. The redesign builds on S1
once plat-retain sends its SHA.

## Pass 4: sign-in, search per repository, Plan (design-pages, 2026-12-11)

githost `proposal/design-director/pages` at **deee7508**. Main was merged twice: 8652b505 (events, S1, sign-in) and
4048a363 (plans, H4, durability). tsc is clean. **tests/web: 106/106 passed. tests/signin: 31/31 passed** (with SIGNIN_SHOTS).
Frames: `frames/signin/`, `frames/search/`, `frames/plan/`.

**Sign-in (68d6ec37).** One layout for the whole flow, `AuthSheet`: a centered heading, a sub-line and one sheet with a
quiet foot. On /signin there are monochrome provider marks (`ProviderMark`: the octicon mark-github, a "G" letterform for
Google, the sign-in icon for OIDC), each a full-width secondary button "Continue with X" (`ProviderButton`). Then an
"or with a name and token" divider. Sign in is primary only when there are no providers. The username page names the
provider and the address. Refused names the address. Claim is the same sheet. Sign-in methods uses set rows:
the provider's mark in a set-icon, the name and address, then "Linked {date} · last used". Unlink… sits at the row, with
Confirm inline. The last method says "Your only sign-in method", so tests/signin follows that copy. A set-add foot
holds the Link X buttons. Instance sign-in is under its own "Instance" nav group:
- Name.
- Who may join, as radio rows. The domains field shows only under Email domains, via :has. The radios use the accent,
  as `.choice` does, not the browser's blue.
- Invites: pending rows with Revoke, joined rows with a success label.
- Providers.

The 390 frames from tests/signin come out scaled down, which is that shooter's resize; ui-shots' frames of the same
pages are correct (`signin.*`, `settings-sign-in.*`).

**Search (ebeee113, d1e5f36b, f887eed9).**
- `/:owner/:repo/search` has Code · Commits · Issues · Pull requests in the repository's shell (RepoHeader `tab: null`).
  The query is sent as `repo:{full} q` (plus is:issue/is:pr). Its ceiling is 5.
- The header's field carries a removable chip on repository pages. The chip is a real checkbox, name=repo. /search
  with ?repo= redirects 303 to that repository's search. Backspace in an empty field unchecks it.
- Global /search is **Repositories · Involving you**.
  - **No Accounts tab**: there's no users-search API, so nothing was invented; it would be one more `SearchKind`.
  - **Involving you** can't be global on main: `involves:@me` without repo: answers 422. So it searches the viewer's five
    most recently active repositories (the API's repo: limit), which is one call. The line says so and links each one:
    "In your 4 most recently active repositories: atlas · … Add repo:owner/name for others."
  - A query that names repo: or a person is searched as typed. When plat-retain makes person queries global, drop the
    repo: prefix and the line.
  - ?type=code|commits, or a query that looks like code, gets one quiet line: "Code and commits are searched per
    repository. Search for q in atlas · scout-notes · …"
  - search/index ceiling: 4.
- ui-pages now points the search ids at the repository search, and adds search-repo, search-pulls and search-involving.

**Plan (b2d6f1fd, d1e5f36b).** PlanUsage is now settings sheets:
- The price sits beside the heading, and the description is the sub-line. Warnings are attention Flashes.
- The facts are a `dl` of set rows: the value on the right, and under it a 12rem thin neutral bar where there's a limit.
  The bar is ink on a border-default track; the inset color vanished on dark sheets.
- The closing paragraph is muted under the sheet.
- Org settings shows the same component (h2). Notifications' account notices became a "Your account" group above the
  repository groups.
- Shot with plans configured: `GITHOST_PLANS="$(cat work/plans.json)"`, giving a Team plan, $12, 2,000 minutes, 2 GB and 10 agents. ui-pages lists
  `settings-plan` only when GITHOST_PLANS is set.

**Copy (7842fadb).** "Agents you started. Each works with you under its own login…"; "Agents started for {org}."
No "owned" is left in UI copy for agents.

**Waiting on main:** invitations (harden-9/10), BillingBox (managed/stripe).

## Landed, and pass 5: invitations, pending lists, Billing, lead's search fixes (design-pages, 2026-12-12)

**Landed** githost main 2d940812 (419f1adc..2d940812) after lead's look. LANDING row marked.

**Pass 5** (proposal/design-director/pages; frames `frames/invitations/`):
- `/:owner/:repo/invitations` and `/orgs/:org/invitation`: the sign-in flow's centered sheet (AuthSheet), Accept (primary)
  and Decline. Repo: "rhea invited builder-7 to write to rhea/atlas. You can accept for builder-7." Org: "builder-7 is
  invited to join routing as a member…". The membership API has no inviter, so the org page doesn't name one. If
  there's no invitation: 404 "No invitation here" with Back to notifications. Ceilings 3 each.
  tests/web accepts one invitation, declines one for an agent, and accepts an org invitation, all axe-clean. The test
  uses rhea's own repository, because `/acceptance/repos` repositories add collaborators at once.
- Access and org People: an "Invited" list (role, who invited, expiry) with Cancel… confirmed at its row. Ceilings +1.
- BillingBox as settings sheets: status in set-body; offers as set rows with the price beside the name (primary only with
  a single offer); Manage billing in set-foot. `.set-sec > h3` styled like h2. tests/billing green.
- Notifications sidebar: an org's invitation threads are listed under "Organizations".
- Lead's search fixes:
  - Tabs: they wrap at their own width on a phone. The library's equal grid columns cut "Pull requests".
  - Wording: results read "builder-7 for ines" when items carry `agent_owner`. plat-retain adds it after S4+S3.
  - Search button: it's the plain library primary already. The brand landing makes dark primary sand.
- The seed's person already accepted routing, so the org-invitation frame shows the empty state. The pending state is
  covered by tests/web, not by a frame.

## Follow-up: invitation specimens, the named org, search's "for" (design-pages, 2026-12-12)

Branch `proposal/design-pages/1` on githost (from main after f0a548bd, rebased on a2b9b80b). Frames: `frames/follow-up/`.

- **Specimens in /-/ui** (fixture data; the seed is unchanged): InvitationForm (rhea invited builder-7 to write to rhea/atlas, accepted by its person; ines invited to join routing) and InvitedRow (builder-7 the agent; reviewer-sam the person, with Cancel… confirmed at its row). The /-/ui baselines now hold the pending states. Crops: `specimens-invitations.light-dark.{1440,390}.png`.
- **One markup, not two:** the invitation pages render `InvitationForm`; Access and org People render `InvitedRow`. Copy settled in the component: "It stops working at once; X never gets access (an org: never joins) through it." A row with no role reads "Invited by …".
- **Lead's (1):** empty invitation pages name the target in bold ("no pending invitation to **routing**").
- **Lead's (2):** nothing local; the button is the library primary, and the brand landing turns dark primary to paper.
- **Search:** results name the author with `Who` (mark, name, "for ines" from agent_owner, plat-retain's 2fba858b). Phones break the meta line around the Who, never inside it.
- The pulls list baseline also moved: main's queue polish (95abda4d) changed that page without retaking it.
- **Accepted (design-director), then one fix:** the light-only red outline on the Cancel confirm was the focus ring. A Confirm takes focus on load, and the light copy of the specimen got it. InvitedRow now passes `focus` through, and its specimen turns it off, as the Confirm specimens do. Also at the director's ask, `.confirm` drops its danger border (plain --border-default in both themes; the head carries the danger). Rebased on the brand (c50e6208); baselines retaken; the gate was green on a6f98d18 (tsc, unit, api/1, web, signin, billing, ui). The specimen crops are retaken on the brand; the search frames are from before it.
