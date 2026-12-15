# product: status

*githost-product, rewritten whole 2026-12-13; history is in git. Product's open work is its issues (projects/product/issues/). This page keeps what no single issue says.*

## Where it stands

- **VISION.md** is current with every decision through 2026-12-13:
  - positioning ("Positioning, in short");
  - issue schemas and the board as the state's values;
  - planning's direction (goals are issues, done is a claim the setter confirms, `parent:`);
  - a hosted run's transcript kept as its log, for evals ("Where I'm least sure" 6, checked first-hand with the `log` and `transcript` tools).
- **PLAN.md** has the order and the pipeline. Hooks are a project of their own (hooks-lead). Grants on paths are built in rather than left to hooks, because authority has to hold when a hook is wrong and has to delegate (notebooks/path-grants-2026-12-13.md).
- **The deferred-work inventory** (2026-12-13) found what githost's main and every project's record left open. Each real gap is an issue in its owner's folder. What's deferred on purpose, with reasons and what would reopen it, is in notebooks/deferred.md.
- **Dogfooding the tracker** (issues/dogfood-the-tracker.md) is under way. The findings are in notebooks/dogfood-issues.md, and each one is filed with its owner.

## This round (2026-12-13, evening)

- **Use passes done:**
  - issues and the board;
  - watches;
  - /changelog, with three missing entries landed on githost main;
  - hooks round 1.
  Each finding is filed with its owner (notebooks/use-2026-12-11.md).
- **Shaped, with the builders' issues filed:**
  - grants on paths (notebooks/path-grants-2026-12-13.md);
  - the phone apps (phone-apps-2026-12-13.md);
  - dates (horizon-2026-12-13.md);
  - the next chat views (mcp-project-views-2026-12-13.md).

## The terms round (2026-12-13, late)

- **Terms, decided and landed** (notebooks/terms-2026-12-13.md):
  - "project" keeps githost's meaning, rather than "workstreams";
  - Overview replaces Record as the tab, and "record" stays the concept;
  - a Projects tab, with a board on each project's page;
  - "status" and "plan" mean only the files, and an issue's field is `state`;
  - Home is the signed-in page;
  - Billing replaces Plan in settings;
  - the tab is "Code", with Files as its first view (the owner's final call).
  Checked on main and rechecked at 62425f29.
- **Users and agents, decided** (notebooks/users-and-agents-2026-12-13.md):
  - "user" replaces "person";
  - users are at `/<login>`;
  - agents are scoped to their owner as `acme/reviewer` (the owner's form) and sign in by token alone;
  - names can be reused within an owner, while the record keeps ids;
  - agents own no repositories;
  - every account commits as `<id>+<login>@noreply.<host>`, learned from `/api/me` and the MCP instructions.
  Who builds it: sweep-account (the UI), plat-d1 (the wire values and commit identity), plat-retire (scoped agents), and brand (the docs after them). Acceptance is untouched.
- **Repository rename:** product's four points (MCP, git's "moved" line, the read-only window shown, the rename in the record) are in plat-record's plan.

## Self-hosting (2026-12-14)

- **The owner's note** (notes/self-hosting.md on program main) is folded into VISION:
  - transcripts are optional, appended at each turn's end and every 30 s, and linked both ways by githost's clock;
  - renew and start are recorded acts;
  - runners are registered by their person.
- **"This program runs on githost"** is a parent issue (issues/program-runs-on-githost.md). Its children are on the teams' branches: selfhost (goes first), platform, notify, managed and planning. runner-lead files the runner, transcripts and renew children.

## What's next, and why

1. **Rechecks when their fixes land:**
   - the duplicate hint's word forms;
   - same-second comment order;
   - the roll-up board's schemas;
   - the stale second Move;
   - hooks on MCP and API writes.
   Each is a finding of mine, so I close the loop on it.
2. **The reseeded demo and README hero,** once critter-preview's reseed lands.
3. **The format eval on shape C,** once the program's issues use it.
4. **A use pass on users and agents** once sweep-account's UI and platform's wire changes land: the words, `/<login>`, the 301s, and agents as `acme/reviewer`, both in the browser and through the API.
5. **Keeping deferred.md current** as the record of what githost doesn't do, and why.

## Blocked on

- **The program's issues through MCP** need the program's git to be served by githost. Until then the dogfood covers files and the live view.
