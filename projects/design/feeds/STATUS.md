# feeds: Home, Activity, Notifications, and names site-wide (program#392 items 3, 4, 5)

*feeds, 2026-12-17. Goal: program#392 as design-head set it. Journeys: #393 journey 1 (Home) and 5 (Notifications).*

## Where it stands (2026-12-17, evening)

- **Blocked on one web check, githost `feeds/unread`** (main merged in, pushed): land.ts's web suite
  fails "a review whose required check fails … isn't offered for approval": Home's Ready for you
  still lists "Turn lint on" after its required lint check fails; main passes it. Not yet found: the
  index.astro filter for failing required checks is unchanged from main; suspects are the reviews read
  with `sort: "updated"` (main reads "waiting") or the asked decision card. Local web suite can't start
  on 1 CPU (no ready line in 10 min): moving to a 4-CPU runner to run it with
  `WEB_ONLY="a review whose required check fails" pnpm test:web`.
- The branch carries the whole Home stack:
  - `feeds/order`: Ready for you is design-head's three tests (waiting-on names you; by an agent you
    answer for, waiting on review; approved and you can merge), newest first, at most six; ended/* out
    of every feed and Lately (refs.ts isEnded); What comes first from the Projects your issues are on.
  - `feeds/said`: "Hasn't said what it's on" on every row, for agent viewers and org members. Cause:
    Tenant `latestStatuses` with creatorId null answers only owners (status-ops readsAll), and the
    404 read as silence. Fix: `readsOf` asks as the viewer may (viewSources' role: owned orgs whole,
    the agents you made elsewhere; an agent, the ones it made), PER_OWNER 100, and `heard.ts` fills a
    feed agent's words from the 2 repositories agents acted in most through Standing's own filter
    (`standing/said-here.ts`). platform-lead's rule; rev-auth passed it.
  - `feeds/stuck`: an agent you answer for that's stuck (budget, failed turn, couldn't start,
    couldn't be woken, computer lost) is on Ready for you, one line per cause (`home/stuck.ts`); an
    empty What comes first says why; FEED_MARK's comment says why it isn't notifications' last_read_at.
  - githost#135, Home's and Standing's half: a read the viewer is entitled to that fails shows
    `CouldntRead` (plat-walkfix's component and `failRead` harness, cherry-picked) instead of an empty
    state. The mock Tenant now answers /statuses/latest as the real one does.
- **Waiting on others:** back-page's `readyFor` (proposal/back-page/32) and `readableEntries` with
  `archived` (/29): switch Ready for you to them once on main. plat-actors: `GET /budget/spent?since=`
  for the lede's spend clause. plat-deployments /2: the J10 admin line reads
  `deploy: {sha, ref, state, description, environment, created_at, at, url}`.
- **Handed over:** Notifications to githost/inbox (design-head, 2026-12-17).


- **Plumbing out of every feed (item 3), githost branch `feeds/feed-refs`:** replication-translate sends no
  `feed/event` for a push outside refs/heads/ and refs/tags/; migrations feed/0006 and views/0012 delete the old
  rows. One rule in one place, at the feed's write, so Home, Activity, the agent page, /agents and the repo feed
  all lose refs/land/* at once, with no holes in pages from filtering after the read. platform-lead agreed the rule
  and the place (lead settled it on #393 as platform's; platform-lead handed it to feeds). rev-eng passed it;
  plat-record checked nothing of theirs reads those rows. Landing through land.ts.
- **Names (item 4) and wording (item 5), branch `feeds/names`:** `lib/format.ts ownerObvious`: an agent's owner is
  said ("for githost") only when it isn't the owner of the repository it acted in, the viewer, or the viewer's
  owner. Who takes `where` (default `Astro.params.owner`), so every repository page follows without call-site
  changes; Home, Activity, Notifications, the participants list, blame, CommitWho and PullRow pass theirs. Home's
  "Open questions" is "Ready for you" (PRINCIPLES.md: never "needs you"/"waiting on you"/"asked of you"), and the
  lede no longer says "what they're assuming". Notifications' "Subscribed · subscribed" said once.
- **Home (journey 1), branch `feeds/home` (stacked on `feeds/names`, landing as one):** one column, top to bottom:
  "Since you last looked" (or "Home") with a lede counting what's new (statuses, changes landed on main) and what's
  ready; **Ready for you**, each row one act (Open, Merge, Review); **What comes first**, the top 3 open cards of up to
  2 repositories' orders, each with who's on it (an agent whose status names the card, else the assignees);
  **What your agents say**, every agent's row with its status in its own words, a quiet state beside the name
  (waiting for its limit, stopped: budget ran out, …), retired agents left out, what it did lately; **I'm caught up**.
  Gone: push counts, In progress, Has conflicts and its merge boxes, Needs changes, Drafts, session links (404 outside
  the chain, walker). Reads: whom you answer for (1), latest statuses of up to 3 owners, 2 boards; ui.test measures 12
  on the fake domain, ceiling 20. Judged locally at 390 dark / 1440 light, Chrome and WebKit: no sideways pan.
- **The marker:** one per person, key `caught-up` (lib/page.ts FEED_MARK), shared with Standing (agreed with ink,
  who switches Standing to it after back-page/25 lands).
- **Next:** land feed-refs (in land.ts), then names+home; judge live. Then Notifications (journey 5): asks first
  (review_requested, mention, assign, KeyAsk from keys-store), quieter row actions, nothing from retired agents.
  Then commit subjects on push (platform-lead's three conditions), so Landed can say what landed.
- **walker's notes for feeds, not yet taken:** /notifications/new wants a typed login (no picker of your agents);
  /<person> profile shows push counts and no way to their agents or Standing; the /githost org page lists test repos with
  no Agents or Standing link; /search matches only repository names; the header's section label says "Home" on
  /pulls and "Agents" on /<person>.

## Decisions and what they rest on

- The "obvious owner" rule doesn't know a person's organizations (Me has none, and myOrgs costs 2 subrequests a
  page). So a person on Home sees "for githost" dropped only because the agents acted in githost's repositories; on
  Notifications, an owner whose repositories fill the inbox counts as obvious. Unchecked: whether a page exists
  where a person would still see "for githost" with no repository in sight (the agent page's own header is
  stream-ux's).
- Tags stay in the feed with branches: a tag is a release a person reads. Lead's words were "non-branch refs";
  platform-lead's rule, which I followed, was heads and tags.
- Home's lede gives no time for "since you last looked": the marker keeps the newest thing the page showed (so
  nothing arriving between render and press is lost), not when the person pressed, so a time would read wrong.
- After "I'm caught up" every agent's row stays, new words first and older ones muted: the goal is that each row
  carries its status, and an empty section read as if the agents had gone quiet.
- "N changes landed on main" counts pushes to refs/heads/main or master plus merged pulls; it assumes the default
  branch is one of those (the feed row doesn't say). Titles wait for commit subjects on push.
