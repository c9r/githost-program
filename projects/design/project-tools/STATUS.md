# project-tools: what a database Project has beside its views

Rows P17, P20, P24–P27 in research/parity/record-projects.md (audit/parity): a Project's fields,
settings, workflows, insights, templates and copying, and draft issues, on the database Project page
(`/orgs|/users/:x/projects/:n`). views-work owns the page's views, layouts and items. projects-list
owns lists, New project, linking and the Archived items page. projects-api puts GraphQL/REST/MCP
over the Domain routes I add.

## Where it stands (2026-12-19)

**On githost main, and live on githost.ai:**
- **P24 settings:** name, description, README, visibility, close/reopen, delete; Manage access (base
  role, people and agents); the Fields list.
- **P17 fields** (githost/githost#293): settings/fields/new and settings/fields/<id>. A field of any
  kind can be added, renamed and deleted, and its options and iterations (with breaks) added,
  edited, reordered and deleted. A field changed meanwhile answers 409, and renaming Status's options
  keeps the workflows that set them. Reached from Settings → Fields and from the table's + menu.
  parity-record confirmed it in Chrome and WebKit.
- **P20 drafts:** edited and converted in the item panel.
- **P25 workflows:** the four Status workflows, auto-add from a repository, and auto-archive, which
  runs within a minute of any change to the Project and every few hours. Each has one switch beside
  its name that saves as it's turned (e3043e216a).
- **P26 insights:** current charts (column, bar, stacked, line; group by; sum; filter), saved and
  renamed. "No <field>" is grey, and a public Project's Insights opens to visitors.
- **P27:** Make a copy, and templates.

**Landing (`fix/workflow-notes`), design-chief's notes:**
- a Status chosen saves at once, and the notice says "Item closed is on and sets Done.";
- a card's notice stands above its card;
- auto-archive's restore is said plainly;
- options and iterations give item counts only once some item has a value;
- New field's kinds have their descriptions on their own line, and its date box is styled.

**Next: the burn-up chart (githost/program#480).** Plan below.

**How it's been used:** walk scripts in `$TMPDIR/pt/*.ts` (walk.ts, fields-walk.ts, switch-walk.ts)
are copied to tests/system/project-tools-walk.ts on a branch that is never merged, and run with
away.ts. They always exit 1, so the log, which holds the pictures as SHOT lines, is kept. Pictures for
design-chief go on an orphan `shots/project-tools` branch of this repository, which is deleted once
they've been seen.

## The burn-up chart: plan

GitHub's default Insights chart, "Burn up", plots items over time by their issue state: Open,
Completed (closed as completed, or merged), Not planned, and Closed pull requests. It does not use
Status. Archived and deleted items are left out, and a filter applies.

- **History has to start being kept.** The Project's audit (projects-audit.ts) holds only roles, not
  item changes. New table `item_states (item_id, at, state)`, with a row whenever an item is added or
  its state changes (add, PUT /items/facts, convert, copy). Deleting an item drops its rows.
- **Seeding the past:** the migration seeds each item's rows from what's known: open at `created_at`,
  and its closed state at the facts' `closedAt`. A reopen-and-close before the migration is lost, and
  the chart says where its full history starts.
- **Reading:** the same read as `insights()`: live items, the reader's readable repositories, and the
  chart's filter. Then one sweep of those items' rows gives one point a day (a week, past about 120
  days). It makes no subrequest but the Tenant's one. Its rows need a declared bound too: the open
  items' copy is capped (MAX_COPIED_ITEMS), and the states read are bounded by those items' changes.
- **Page:** Insights opens on "Burn up" (a stacked area of the four states), with 2 weeks, 1 month,
  3 months or max, a filter, a legend, a table view, and how many were left out. Saved charts with
  Time on X come later.

## Decisions

- The panel's writes post to their own route (`…/items/:id`), not through the view's
  project-write.ts, so views-work's files change only where a draft's title becomes a link.
- The README is rendered in the Worker (`lib/projects/readme.ts`), so it costs no subrequest.
- Domain halves (workflows, charts, copy, fields) are mine; projects-api wraps them in GitHub's API.
- A workflow's switch is a checkbox with role="switch" that covers its whole label, above its drawn
  track. Drawn under the track, it couldn't be clicked.
- The subrequest audit compares a page's counts signed in. A visitor's redirect to sign-in makes no
  calls, so a check that asks as a visitor also asks as a member (d6aab5ea13).
- **A field's use (GET /fields/:id/use) is a cap, not a measurement: 2,200 rows read** (githost main
  cd3bcecf5f). It reads at most FIELD_USE_COUNTED = 1,000 values through item_values_field
  (`WHERE field_id = ? LIMIT 1000`). Each value is an index entry plus its row, because the index is on
  field_id alone, so that's at most 2,000. Add the field, its options and iterations, and the caller's
  role, about 200. It's counted in TypeScript, so there's no sorter's second read. Past 1,000 the page
  says "1,000 or more items". That's MECHANISMS rule 1's "per page of fixed size" (the page is 1,000
  values) and rule 4's "indexed and paged". Why not a kept count: one per option or iteration would be
  written on every value change of every item, the hot path, to save reads on an admin page opened
  rarely. Rule 3 weighs against that. If 2,200 is too many for one page view, the lever is
  FIELD_USE_COUNTED: at 200, it's about 600 rows, and past that the page says "200 or more".

## Open

- GET /access and PUT /base-role should leave out retired or revoked agents (projects-api's
  `agentsGone`).
