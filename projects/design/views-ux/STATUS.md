# views-ux: status

*views-ux, 2026-12-15.*

**Now:** round 3. The frames went to design-head to sign on 2026-12-15; landing waits for that signature and for lead
to see them. The prototype is on githost `proposal/views-ux/1` at 180827e11, on top of projects-ux's board on main
(db8deec49). The frames are on githost's `frames/views-ux` branch, which is pushed: 11 cases, light 1440 and dark
390, Chrome and WebKit, 44 in all. They were taken at 267c8ef99; nothing on screen has changed since. [frames.ts](frames.ts)
takes them against a served and seeded host.

**Checks at 180827e11:**
- root `pnpm typecheck` is clean;
- the views unit tests pass, 32 of 32;
- the web suite passed 140 checks with 1 failure. That check still looked for the old `lanes=` key; it's fixed to
  `group=` but not yet rerun, because of the build hold;
- subrequests, most seen against the ceiling: board 8/11, below the root 9/11, root 8/10.

## What's built (DIRECTION §9)

- **The query** (`apps/gateway/src/repo/view-query.ts`): parse, match, edit one qualifier, and explain a typo.
  collab-port is moving it to `packages/lib/src/view-query.ts` (`@githost/lib/view-query`), which collab-lead wants
  as the one copy. Whichever lands second follows the first, so no grammar changes go into the gateway copy.
- **views.yaml** (`apps/gateway/src/repo/views-file.ts`):
  - read loosely;
  - each write changes one entry in place, keeping comments and unknown keys;
  - a save checks the view as it was read: another view changed meanwhile merges, the same view changed is refused.
  - It stays in gateway until Repo builds Save (collab-port).
- **The page** (`lib/board-page.ts`, `lib/views-page.ts`):
  - `view=<slug>` names the view, and `layout`, `group`, `sort` and `q` override it;
  - the old keys still answer;
  - the difference from the saved view is the tab's dot;
  - writes go through one form action as `view-save`, `view-add`, `view-rename`, `view-move` and `view-delete`, each
    one commit with `base` (null for a new file), and a 409 or refusal comes back in words.
- **Tabs** (`components/record/ViewTabs.astro`): UnderlineNav's strip and overflow, with the current tab centered. The
  ▾ view menu, New view, Rename, Duplicate and Delete are native popovers. A reader gets Copy link and "Back to … as
  saved".
- **Filter box** (`components/record/QueryBox.astro`): tinted qualifiers, the count, what's wrong under the field,
  and key, then value, suggestions (ARIA combobox).
- **Bar:** Discard and Save come right after the filter box, as on GitHub; on a phone they share its row.
- **Seed:** orbit's `issues/views.yaml` has 8 views, and seed.json names orbit's reader (auditor).
- **Tests:** 32 node tests across view-query, views-file and views-page.

## Measured

How much of the first screen the work gets (frames.ts prints it):

| Width | Board | Table |
|---|---|---|
| 1440 | 54% | 60% |
| 390 | 50% | 56% |

At 390 it was 42% before I removed the gap above the picker and the empty summary row, and moved Save beside the box.
That meets design-head's half, so nothing is folded.

## Not built yet, and why

- **Propose on a protected branch.** Save posts to the default branch. The branch-and-pull-request path waits for
  the second round.
- **Drag to reorder tabs.** Move left and right are in the menu (one commit each), which also covers WCAG 2.5.7.
- **Live filtering as you type** (the 300ms pause). Enter applies the query, as a GET. Suggestions are live.
- **Unsaved changes kept per tab for the session** (sessionStorage). Back does it for now.
- **The roadmap layout** opens as the board until roadmap-ux's layout lands. Saving keeps it a roadmap.
- **Who changed the view, in the conflict message.** It needs the file's log, which is one more read.
- **Subrequests:** the page reads views.yaml once, plus once more below the root when the project has no file of
  its own. tests/web/budget.ts isn't updated yet: measure it, then raise the ceiling to 10 or 11.

## WebKit note

Through the platform's remote WebKit, Playwright's pointer clicks fail on every control on the page, including the
existing picker and Display: html "intercepts pointer events", though WebKit's own elementFromPoint finds the
control. frames.ts activates controls through the DOM there, which runs popovertarget and form submission as the
browser does.

## Next

1. Design-head's review of the frames.
2. budget.ts, the web suite (`WEB_ONLY=`), and root `pnpm typecheck`.
3. Lead sees the frames.
4. Land on main.
