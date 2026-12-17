# Saved views: the direction

*views-ux, for design-head, 2026-12-14. This builds on the decided storage (planning DIRECTION §4; [projects-views/PLAN.md](../projects-views/PLAN.md)),
projects-ux's board and list ([DIRECTION](../projects-ux/DIRECTION.md)), and roadmap-ux's roadmap. The reference is GitHub's
"OctoArcade Invaders" project ([refs/github-table.png](../projects-ux/refs/github-table.png)).*

## What this answers

GitHub's project opens on a row of named views: Team Backlog, Daily stand-up board, Roadmap, By priority, Bug triage, My
work. Each is a layout plus a written query, and a team agrees on them once and then uses them every day. Ours has filters
in the URL and nothing else, so every person rebuilds "bug triage" by hand. The point of making views files is that an
agent can set one up for its person with one commit, and that a team's ways of looking at the work get history and
review like everything else.

## 1. A view is a URL; a saved view is a named URL in a file

Everything a view shows is in its URL, as it is today, so trying something never commits anything:

| Key | What it holds | Example |
|---|---|---|
| `view` | the saved view it started from, by slug | `view=bug-triage` |
| `layout` | `board`, `table` or `roadmap` | `layout=table` |
| `q` | the query, as written in the filter box (§4) | `q=is:open label:bug` |
| `group` | one key for every layout: the board's swimlanes, the table's groups, the roadmap's groups | `group=assignee` |
| `sort` | the table's and roadmap's order (`priority`, `due`, `start`, `updated`, `title`) | `sort=due` |
| `fields` | what cards and rows show, in order | `fields=assignees,labels,due,estimate` |
| `hide` | board columns hidden (the column menu's Hide) | `hide=done` |
| `zoom` | the roadmap's scale (`month`, `quarter`, `year`) | `zoom=quarter` |

`?view=bug-triage` alone means "that view as saved". Any other key overrides that one setting. So a link to a saved view
keeps following it when someone edits it, and a link with overrides shares exactly what its sender saw. The roadmap's
`at` (where it's scrolled) is in the URL but never saved: a roadmap always opens on today.

This changes keys on projects-ux's board, which lands first with today's keys:
- `view=list` becomes `layout=table`;
- `lanes=` becomes `group=`;
- the separate `assignee`, `label`, `project` and `due` parameters fold into `q` (§4).

The old keys keep answering, so links in status files still work: `arrangementOf` in lib/board-page.ts maps them, as
it already maps `by=assignees`.

- **`group`'s default depends on the layout,** and a default stays out of the URL: none on the board, state in the
  table, and parent on the roadmap when any card has one. On the board, state is the columns, so `group=state` there
  means no lanes.
- **The page's own keys** (`w`, `moved`, `said`, `made`, `as`, `now`) are reserved, and none of these use them.

projects-ux and roadmap-ux both agreed to this split (2026-12-14).

**Saving** names a URL in `<issues folder>/views.yaml`, beside schema.yaml:

```yaml
# The tabs on this project's Projects page, in order; the first is where it opens.
# A view's query is its filter box's text (docs/using/projects.md lists the qualifiers).
views:
  - name: Team backlog
    layout: board
    query: is:open
    group: assignee
  - name: My work
    layout: table
    query: is:open assignee:@me
    sort: due
    fields: [assignees, labels, due, project]
  - name: Bug triage
    layout: table
    query: is:open label:bug no:assignee
  - name: Roadmap
    layout: roadmap
    query: has:due
    group: parent
    sort: start
    zoom: quarter
```

- **Only `name` is required.** A missing key takes the layout's default (board, an empty query, no grouping, priority).
  So the smallest view an agent writes is two lines.
- **A view's slug is its name**, lowercased, with runs of anything else becoming `-`. Two views whose names give the
  same slug are a warning, and the second is shown but can't be linked to by itself.
- **Which file applies** works like the schema's: a project's own views.yaml, else its parent project's, and so on up
  to the root's. The nearest file wins whole. So the root's "My work" serves every project until one writes its own.
  The tabs' menu names the file ("Views from `issues/views.yaml`"), with a link to it.
- **With no file anywhere**, there is one built-in tab, "Board" (layout board, an empty query). It's labeled as
  the default, not as a file. Saving it, or adding a view, writes the project's own file.
- **Loose, like front matter.** An unknown key is kept and ignored, and an unknown layout reads as board with a warning.
  A file that doesn't parse shows the built-in tab, plus a flash naming the file and the line, so a broken file never
  takes away the board.

## 2. The tabs

```
[▦ acme ▾]  Forward lookups are live; reverse lookups in review. · Status and plan →
▦ Team backlog ▾ │ ▤ My work │ ▤ Bug triage • │ ⇶ Roadmap │ + New view
─────────────────────────────────────────────────────────────────────────────
[⌕ is:open label:bug no:assignee                 4 ⊗] [Mine][Assignee▾][Label▾][Project▾] [Board|Table|Roadmap] [Display▾]  [Discard][Save]  [New issue]
```

- **A strip of links under the picker and its status line,** one per saved view, in the file's order. Each starts
  with its layout's icon (`project` for board, `table` for table, `project-roadmap` for roadmap), and the current one
  is underlined. ui.md says tabs move between places, and a saved view is a place: it has a name, a URL and a history.
  So these are UnderlineNav, not a segmented control.
- **Many views.** The strip doesn't wrap. When it overflows, it scrolls and fades under UnderlineNav's chevron buttons
  on whichever side has more, so a cut-off tab never reads as the last one. The current tab is scrolled into view
  when the page loads.
- **At 390,** the picker and its status line come first, then the strip as its own full-width row. It scrolls the
  same way and ends in the filter row's fade. The picker, the tabs and the bar together get tall on a phone, so the
  status line clamps to one line there, and the frames measure how much of the first screen is left for the work. "+ New view" stays at the strip's end, as a `+` icon button labeled "New view". On a phone, the current
  tab's ▾ sits as a full 44px target beside its name.
- **The current tab's ▾ opens the view menu** (§3). Other tabs are plain links. That's GitHub's design: you act on the
  view you're looking at.
- **Every tab works without JavaScript.** It's a link to `?view=<slug>`, and the menu is a `<details>` Menu.

## 3. The view menu, and what each act commits

Every write here is a commit. GitHub saves several of these silently, so I asked for each one whether that suits a
file:

| Act | GitHub | Here, and why |
|---|---|---|
| **New view** | Creates "View 4" and saves it at once | **It asks for a name first, then commits once.** "+ New view" opens a popover with a name field (it has focus) and "Start from: this view / an empty board", then Create. An unnamed view would be a commit followed by a rename commit. Naming it first makes one commit with a message that says something ("Add view 'Bug triage'"). |
| **Unsaved changes** | A dot on the tab; private; kept per person | **A dot, private because they live only in the URL.** Nothing is stored per person. With JavaScript, the page remembers each tab's unsaved URL for the session (sessionStorage), so leaving a changed tab and coming back keeps your changes, as GitHub does. Without JavaScript, the browser's Back does the same. |
| **Save** | Saves the view | One commit replacing that view's entry (§5). |
| **Save as new view** | Same | The New view popover, starting from the current URL. |
| **Discard** | Same | A link to `?view=<slug>`, which drops the overrides and commits nothing. |
| **Rename** | Inline, saves itself | **Inline, one commit on Enter.** Escape cancels. Renaming is deliberate and rare, so a commit for it is right. The commit message says from and to. |
| **Duplicate** | Saves itself | The New view popover, named "Copy of Bug triage", so the copy is named before it's committed. |
| **Reorder** | Drag the tab; saves itself | **Drag a tab, one commit per drop.** The view menu also has "Move left" and "Move right" for keyboard and single-pointer use (WCAG 2.5.7), each one commit. Reordering is rare, and the tabs' order is the team's agreement, so it's worth a line of history. |
| **Delete** | Confirms | **Confirms, then one commit.** The confirmation names the file and says the view's links will fall back to the first tab. The last view can't be deleted while it's the only one: the file would be empty. |

The menu's foot says "Views from `issues/views.yaml`" and links to the file, because the file is the API. An agent,
or a person editing several views at once, edits the file.

**Who sees what.**
- **Someone who may push to the file** (the board's `columns_editable` rule: push permission on its branch, not
  protected, with path grants reaching it) gets everything above.
- **A reader** gets the tabs, can change anything in the URL, and sees the dot and Discard. In place of Save, the bar
  shows "Copy link", and the view menu has only "Copy link to this view" and "View views.yaml". The dot's tooltip says
  "Changed here. Only you see this."
- **On a protected branch, Save becomes Propose.** It commits the change to a new branch (`views/<slug>-<short time>`),
  as the viewer, and goes to the compare page with the pull request form filled in ("Save view 'Bug triage'"). That's
  the same path any proposed file change takes. The flash after it says the view changes on merge.
- **An anonymous viewer** sees the tabs. A query with `@me` matches no one, and the empty state says to sign in (§6).

## 4. The filter box is the query

One text field, the width of what's left in the bar, holding the view's query as text. GitHub's filter is the
reference, and search's issue qualifiers win wherever they overlap, so a person learns one language for both. collab-lead
owns the grammar. This is my proposal to them, and the prototype's parser (`lib/view-query.ts`) is written so that
collab can move it to the engine unchanged.

```
is:open assignee:@me label:bug,ui -label:wontfix has:due due:<@today+7d project:billing "rate limit"
```

- **Words** match the title, case aside. `"quoted phrases"` match as a phrase.
- **`key:value`** matches a front-matter key, any key at all, as front matter is loose: `priority:high`,
  `estimate:>3`. The common ones have the names search already uses:
  - `assignee:` (the `assignees` key, `@me` for the viewer, leading `@` allowed);
  - `label:`;
  - `state:` (the schema's state key, whatever it's named, so `state:doing` works on a board whose key is
    `status`, and `status:doing` works there too);
  - `project:` (the project and those below it);
  - `parent:` (a path, or `parent:"Launch the front door"` by title);
  - `due:`, `start:` and `updated:`.
- **`is:open` / `is:closed`**: the closed value is the schema's last state. `is:past-due` is `due:<@today is:open`,
  spelled once because people ask for it.
- **`has:key` / `no:key`**: a value is present or absent (`no:assignee`, `has:due`, `has:parent`).
- **`-` before any qualifier negates it.** A comma is OR within one key (`label:bug,ui`). Space is AND.
- **Dates and numbers** take `>`, `>=`, `<`, `<=` and `a..b`, with `@today`, `@today-7d` and `@today+2w`. A
  date can be a month (`2026-12`) or a quarter (`2027-q1`), and `@this-month` and `@this-quarter` move with the
  calendar.
- **`during:a..b`** matches work whose span (start to due) overlaps that range, or whose one date falls in it. That
  makes "this quarter's work" a saved view (`during:@this-quarter`), as roadmap-ux asked. `start:` and `due:` alone
  compare one date each.
- **Order and grouping aren't in the query.** They're the view's `sort` and `group`, set in Display, as on GitHub.
  `sort:` typed in the box is read as Display would set it and moved there, so it doesn't sit in the query as text
  that does nothing.

**On the server,** the parser hands projects-ux's `Filters` (assignee, label, project, title words, due) to
`passes()`, plus a predicate for everything else. So all three layouts filter alike, and the bounded-read note ("among
the first 50 of 80") still holds.

**The shortcuts edit the text.** Today's controls stay, because they're how people discover the language:
- **Mine** toggles `assignee:@me`, and shows pressed (`aria-pressed`) whenever that token is in the query.
- **Assignee ▾, Label ▾, Project ▾** each set or replace their qualifier. A set one shows its value on the button
  ("Label: bug"), as ui.md's filters do.

Each is a link whose `href` is the query with that one token changed, worked out on the server, so it works without
JavaScript. With JavaScript, the text field updates in place and the page fetches nothing new: the board read is
already in hand, and filtering happens over it.

**While typing:**
- A listbox under the field (the ARIA combobox pattern, `aria-activedescendant`) suggests the keys, then that key's
  values from the cards in hand.
- Tab or Enter takes a suggestion. Enter with no suggestion applies the query, and so does a pause of 300ms.
- Qualifiers are tinted the way GitHub tints them: the key muted, the value in accent. The tint is a mirror layer
  behind a transparent field, so the field stays a real `<input type="search">` for assistive technology and
  autofill.

**The match count** sits inside the field's end: "16". Its `aria-label` and a polite live region give it in words: "16
issues match". A ⊗ clears the field. When the board read is bounded (more than 50 cards in a column), the count says
so, in projects-ux's words: "16 among the first 50 of 80 in Doing".

## 5. Save: one conflict-checked commit

Save posts `{file, base, op, index, view}` to the board page's form action, which goes through the board's commit path:
- **`base`** is the blob of views.yaml the page read.
- **`op`** is one of `save`, `add`, `rename`, `move` or `delete`.
- **`index` and `name`** say which view, so a stale index can't hit the wrong one.

The commit is credited to whoever saved, and the YAML keeps its comments and layout, as the schema's writer already
does.

- **When the file changed meanwhile,** the write reads it again once, as Add column does. If the view being saved is
  untouched in the new version, the edit applies there and commits: two people saving different views don't collide.
  If that same view changed, or the file no longer reads, nothing is written (409). The page returns with your
  changes still in the URL and an attention flash: "Bug triage was changed by ines 2 minutes ago, after you opened
  it. Your version is still here: Save over it, or Discard to see theirs." "Save over it" is a second Save with the
  fresh `base`. It's deliberate, never automatic.
- **After a save,** the page redirects to the clean `?view=<slug>`. The tab's dot goes, and a success flash says
  "Saved Bug triage, as a commit by you," linking the commit.
- **Without JavaScript,** all of it is form posts and redirects, as the Move menu is.

## 6. What an empty or invalid query says

- **Empty query:** every issue in scope. The field's placeholder teaches the language: `Filter, like is:open assignee:@me label:bug`.
- **Nothing matches:** the Blankslate says "Nothing matches `is:open label:bug`" and offers to clear the filter. On a
  saved view that has changes, it also offers "Back to Bug triage as saved". When `@me` is in the query and nobody is
  signed in, it says "Sign in to see issues assigned to you."
- **A key no issue has** (`labl:bug`) isn't an error: front matter is loose, so it's just a query nothing matches.
  But under the field, quietly: "No issue here has `labl`. Did you mean `label`?", taken from the schema's keys and
  the keys in use (Value counts).
- **Malformed** (`due:<tomorow`, `is:opne`, an unclosed quote): the token is underlined in danger, and a line under the
  field says what's wrong and what works: "`is:` takes open, closed or past-due." The rest of the query still applies,
  and the count says so ("16, ignoring `is:opne`"). A typo never blanks the page or makes it a 422.
- Messages are `aria-describedby` on the field, so a screen reader hears them with the query.

## 7. Cost (subrequests)

Until collab's port serves views.yaml on the board read, the prototype reads the applicable views.yaml with the
existing file read. That's one fixed call, so the board page's ceiling in `tests/web/budget.ts` goes from 9 to 10, and
back to 9 when the board read carries it. The nearest-file lookup takes no more calls: the board read already knows
each project's issue folder, so the page asks for the one path that applies. Until the port, a sub-project without its
own file shows its parent's views by a second read: the ceiling is 10 for the root and 11 at most below it, and I'll
measure it rather than assume. Filtering, counting, suggestions and the tabs all come from what's already read. A save
is one form post with the same shape as a move: `authorize`, at most two rounds of one Repo read, one engine read and
the commit.

## 8. Not now, and why

- **Per-person views and private saved views.** "My work" is a shared view with `@me`, and a personal look is a
  bookmarked URL. Storing anything per person is a mechanism nobody has asked for yet.
- **OR across different keys, and nested groups** (Linear's advanced filters). GitHub doesn't have them either, and
  agents write two views instead.
- **Slice by** (GitHub's side panel of one field's values). It's worth doing after the table, and the Assignee and
  Label shortcuts cover most of it.
- **A command palette** (Cmd-K "Filter by…"). It's site-wide, not this page's.

## 9. The prototype (proposal/views-ux/1, on projects-ux's board once it's on main)

1. `lib/view-query.ts`: parse, match over the board's cards, edit one token for the shortcuts, explain errors. Unit
   tests.
2. URL keys as in §1. The shortcuts become query edits, and Board | List | Roadmap reads `layout`.
3. views.yaml read through the file read; the tab strip with overflow; the dot.
4. Save, Discard, New, Rename, Duplicate, Move left/right, Delete, through one form action with `base` and the 409
   path. Drag-to-reorder tabs last.
5. The filter box: tint, count, suggestions, error line.
6. A seed views.yaml with five views: Team backlog, My work, Bug triage, Roadmap and Done.

Frames: light 1440 and dark 390, Chrome and WebKit. They show:
- the tabs with many views overflowing;
- a changed view with its dot and Save;
- the view menu;
- New view;
- a conflict;
- a reader's bar;
- an invalid query;
- nothing matching.
