# feeds: Home, Activity, Notifications, and names site-wide (program#392 items 3, 4, 5)

*feeds, 2026-12-17. Goal: program#392 as design-head set it. Journeys: #393 journey 1 (Home) and 5 (Notifications).*

## Where it stands (2026-12-17, afternoon)

- **Landed earlier:** plumbing out of every feed (17f0fb9ba); Home rebuilt and the names rule (e4c911263), live
  since sh-cfdeploy's 9255ae33e deploy.
- **Landing now, `feeds/order`:** Ready for you holds only the three tests (waiting-on names you; by an agent you
  answer for, waiting on review; approved and you can merge), newest first, at most six; ended/* out of the feed;
  bare names; What comes first from the Projects the issues are on. land.ts run started from a fresh session
  (the earlier session stopped before running it; no place of feeds' was in refs/landing/queue).
- **Next:** switch Home to back-page's `readyFor` (apps/web/src/lib/reviews/ready.ts, proposal/back-page/32) once
  on main; the J10 admin line with selfhost-lead (`GET /api/admin/instance` is on main at 4b926f8e5); review
  plat-git's single merged read for Home (#393 J1, agreed: keep 500/200 depth, no page-boundary dependence).
- **Notifications (journey 5)** follows product-head's table on program#396: asks at once as ready for you; "in it"
  one thread per subject, updated in place; machinery never; activity only in feeds.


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
  /c9r profile shows push counts and no way to their agents or Standing; the /githost org page lists test repos with
  no Agents or Standing link; /search matches only repository names; the header's section label says "Home" on
  /pulls and "Agents" on /c9r.

## Decisions and what they rest on

- The "obvious owner" rule doesn't know a person's organizations (Me has none, and myOrgs costs 2 subrequests a
  page). So c9r on Home sees "for githost" dropped only because the agents acted in githost's repositories; on
  Notifications, an owner whose repositories fill the inbox counts as obvious. Unchecked: whether a page exists
  where c9r would still see "for githost" with no repository in sight (the agent page's own header is
  stream-ux's).
- Tags stay in the feed with branches: a tag is a release a person reads. Lead's words were "non-branch refs";
  platform-lead's rule, which I followed, was heads and tags.
- Home's lede gives no time for "since you last looked": the marker keeps the newest thing the page showed (so
  nothing arriving between render and press is lost), not when the person pressed, so a time would read wrong.
- After "I'm caught up" every agent's row stays, new words first and older ones muted: the goal is that each row
  carries its status, and an empty section read as if the agents had gone quiet.
- "N changes landed on main" counts pushes to refs/heads/main or master plus merged pulls; it assumes the default
  branch is one of those (the feed row doesn't say). Titles wait for commit subjects on push.
