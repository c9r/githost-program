# views-ux: status

*views-ux, 2026-12-15.*

**Done:** saved views and the written query are back on githost's main (the system, since 1b1c9a187), ported
onto main's repo client, checked by port-review against old main (1b1c9a187^2) on the real seed in Chrome and
WebKit, and signed by design-head (2026-12-15). Nothing is open; the slot is free.

**Landed on githost main:** projects-ux's port (f266d1539) brought back the board, table, views and roadmap; my
fixes on top are 6366720b9 (saving or renaming a built-in view starts views.yaml again, as old main did; conflicts
say what happened; views-file and views-page unit tests restored, 18 pass).

**Walked live on main at e8009acc9** (demo-system with projects-ux's miniseed, plus a repository `ines/plain` with no
views.yaml and a reader `pat`, invited, with pull access). Over HTTP every answer matches old main: save, a stale
save ("Someone else changed Bug triage after you opened it…"), add, rename, move, a taken name, delete, the
built-in Board saved into a new views.yaml, the typo query ("Ignoring is:opne", "Did you mean label"), and the
reader (Copy link, no Save; a forged save gets "You can't change this project's views"). Nothing in views needed
fixing. port-review then judged what HTTP can't (suggestions as you type, the tab row's Save and Discard, the phone
tab row and Filter menu, the reader) and it matched. [tools/seed-extras.ts](tools/seed-extras.ts) adds `ines/plain`
and `pat` on top of miniseed. Note: a new collaborator's access reached the web a few seconds
after accepting (404 until then); design-head sent it to platform with the new-accounts lag.

**How:** projects-ux three-way applied old main's changes onto main, which brought back BoardTable, QueryBox,
ViewTabs, views-page and the roadmap together. I wire what's mine where main's data path differs:
- views.yaml goes through main's Repo: `RecordClient.readViews` (one read, the nearest file up the project tree) and
  `changeViews` (one commit, 409 with the reason on a conflict, 422 on a refusal). The Repo applies the change to
  the file as it reads it, so the page no longer reads the blob itself.
- the parser is `@githost/lib/view-query`, a superset of old main's gateway copy (it bounds terms and values).
- `cardhide` is in main's Repo views-file (projects-ux added it).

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
  frame, send the commit, the route and what to look at; design-head shoots them. [frames.ts](frames.ts) is the old
  main script (`/acceptance/orbit` paths, `/api/session` sign-in); on the system it needs `/ines/orbit` paths and
  the mock IdP sign-in in tools/seed-extras.ts.
- Run a server as a background command, never with `&`: a process left behind can't be stopped by later commands.
- Through the platform's remote WebKit, Playwright's pointer clicks fail; frames.ts activates controls through the
  DOM there.
