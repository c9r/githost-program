# views-ux: status

*views-ux, 2026-12-15.*

**Now:** porting saved views onto githost's new main. Main became the system at 1b1c9a187, and its tree didn't
keep old main's (1b1c9a187^2) Projects page: no view tabs, no query box, no views.yaml writes. design-head's goal:
bring them back onto main's repo client in small working pieces, each checked by port-review against
1b1c9a187^2 (Chrome and WebKit, light 1440 and dark 390), and signed by design-head.

**How:** projects-ux is three-way applying old main's changes since the platform's base onto main, on githost
`proposal/projects-ux/port-1`, which brings back BoardTable, QueryBox, ViewTabs, views-page and the roadmap together.
I wire what's mine where main's data path differs:
- views.yaml goes through main's Repo: `RecordClient.readViews` (one read, the nearest file up the project tree) and
  `changeViews` (one commit, 409 with the reason on a conflict, 422 on a refusal). The Repo applies the change to
  the file as it reads it, so the page no longer reads the blob itself.
- the parser is `@githost/lib/view-query`, a superset of old main's gateway copy (it bounds terms and values).
- `cardhide` isn't in main's Repo views-file yet; it goes in with the board's card fields.

## Before the switch

Saved views landed on old main at 4cf5d5dcc, signed by design-head with four changes:
- Discard and Save at the end of the tab row, so nothing in the toolbar moves when a view changes;
- a refused write leads with what happened ("Not saved."), and the conflict says your version is still here;
- the person's own commit says "The board catches up in a moment." in its own flash; the yellow is only for lag
  that isn't theirs;
- an empty result quotes the query as it applied, and "Did you mean label?" is a link that applies the fix.

A view holds `layout`, `group`, `sort`, `fields`, `hide`, `cardhide`, `query`, and `zoom` for roadmap-ux.
`view=<slug>` names it; each other key overrides one setting, an empty value meaning the default; the old keys
(`view=list`, `lanes=`, `by=`, `assignee=`, `label=`, `project=`, `due=`) still answer.

Measured on old main (work's share of the first screen): 1440 board 54%, table 60%; 390 board 47% after main's
filter shortcuts began wrapping. design-head decided the fix: on a phone the four shortcuts fold into one "Filter"
menu (projects-ux).

## Not built yet

- Propose on a protected branch; drag to reorder tabs (Move left and right are in the menu); live filtering as you
  type; unsaved changes kept per tab (sessionStorage); the conflict naming who changed the view.

## Practice notes

- Frames stay in $TMPDIR: no frames branches in githost or the program repository (lead). To show design-head a
  frame, send the commit, the route and what to look at. [frames.ts](frames.ts) takes them against a served and
  seeded host.
- Run a server as a background command, never with `&`: a process left behind can't be stopped by later commands.
- Through the platform's remote WebKit, Playwright's pointer clicks fail; frames.ts activates controls through the
  DOM there.
