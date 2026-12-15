# astro-check: type-checking apps/web's .astro files

sh-astro-check, 2026-12-14. Issue: [astro-frontmatter-typecheck](../issues/astro-frontmatter-typecheck.md).

## Where it stands

- `apps/astro-check` (selfhost-lead's package) runs @astrojs/check on its own TypeScript 6. `pnpm -r typecheck` picks it up, so the root `pnpm typecheck` (the gate's tsc suite) runs it after `scripts/astro-types.ts`.
- Landed on githost main as 9773c7988. Against main it found 132 errors (133 in lead's earlier count). Pages that landed on main during the work added 20 more (issues/new.astro, pulls.astro, projects/[...path].astro). All are fixed, and it reports 0 errors, 0 warnings, 0 hints.
- To run it alone: `node scripts/astro-types.ts` at the root, then `node check.ts` in `apps/astro-check`. It takes about 55 s wall time on its own. The whole `pnpm typecheck` takes about 1m45s, because `pnpm -r` runs the packages in parallel. The checker prints ANSI colors. To read its output: `sed -E 's/\x1b\[[0-9;]*m//g'`.

## How the errors were fixed, and why

- **exactOptionalPropertyTypes props (about 65).** I added `| undefined` to the optional prop where it's declared, as githost's CLAUDE.md says ("pair `?:` with `| undefined`"). I did not change the call sites. I first applied it to every bare optional prop in components/layouts (75 files), then reverted that. It gave props such as `x?: string | null | undefined` three forms of "absent", and it would conflict with other projects' in-flight work for nothing. The fix is limited to the props that errored.
- **Who's `forWhom` and `kind`** take `undefined` only, no longer `null` as well. Call sites that passed `?? null` now pass undefined. Record types whose wire form is `null` (lib/record.ts `Who.owner`) are converted at the call: `?? undefined`.
- **lib/api.ts query option types** (`ref?`, `after?`, `limit?`…) gained `| undefined`: `qs()` already drops undefined values.
- **Types that were wrong, not the pages:**
  - `Blame.commits` was `Commit & { pushedBy?: undefined }`. `Commit.pushedBy` is required and can't be undefined, so the intersection reduced to `never`, and blame.astro was effectively unchecked. It's now `Omit<Commit, "pushedBy"> & {...}`.
  - `RepoDetail` lacked `visibility`, which the gateway always sends. RepoHeader cast it in with a `{ login }` owner branch that can't happen. The cast is gone.
  - `CodeSearch.items` lacked `url`, which the gateway sends. SearchView reads the ref from it.
  - `overCap` was declared `e is ApiError`. A false answer then narrowed `e` to `never` in compare.astro. It's a plain boolean now.
- **Client `<script>` blocks:** `@cloudflare/workers-types` merges HTMLRewriter's `Element.append/after` into the DOM's `Element`, so `document.body.append(node)` doesn't type-check. I used `appendChild` and `insertAdjacentElement("afterend", …)`, which behave the same.

## Real bugs it found

- `/oauth/consent` read `me?.login`, but `Me` has no `login` (it's `name`), so the page always said it would act as "you".
- The decision page filtered `personOf()` results with `p !== null`, but personOf returns `undefined` for non-persons. One such entry threw, the `.catch(() => [])` swallowed the error, and "Hand to…" came up empty.
- Minor, not visible: actions/jobs/[id] computed `jobTook` before checking the load result for a `Response`.

## Dead code it named (removed), with history, for design-head

- `pages/index.astro` `awaitingInPlace`: an empty "Awaiting a verdict" moved below groups with rows. "Overview recomposed" (71c500197) superseded it.
- `CodeHome.astro` `authorDiffers`: "authored by X" on the latest commit. Provenance on every commit replaced it in 2a3ff4c95.
- `notifications/index.astro` `PARTICIPATING`: a participating reason's Label was tinted accent. The account-pages composition (834974643) dropped it, and reasons now show as plain text. Flagged to design-head in case it wasn't intended.
- `ForYou.astro` `base` prop: issue links don't take a branch.

## For whoever comes next

- New pages must pass the check. The usual traps are optional props passed `x={maybe}`, which need `| undefined` on the prop, and indexing an array (`a[0]`) without a guard.
- When TypeScript 7.1 ships `@astrojs/ts-content-mapper`, `tsc` can read `.astro` itself, and apps/astro-check goes (see check.ts's header).

## Landing (2026-12-14)

- The gate's first full runs failed on machine load: timeouts, then `EADDRNOTAVAIL` when loopback ports ran out. The merge-box web failure was main's own: plat-d1's draft-row fix 66213bd1f fixed it. I then ran the reached suites (`node scripts/gate.ts --only web`, then unit, signin, ui) one at a time, and all four passed.
- scripts/gate-reach.ts: `apps/astro-check/` reaches no suites of its own, since tsc runs for every change. Before this, unknown paths reached every suite.
- Main's newer pages each brought a few new errors while this was in flight. That's what the check is for; from now on they show in `pnpm typecheck`.
- `pages/index.astro`'s `awaitingInPlace` was updated again on main (collab-drafts) while still never read. I removed it again. If the rule it describes is wanted, it needs wiring into the template.
- `projectView` (lib/record-views.ts) returns `null` only when called with `missing: "none"`, but its type doesn't say so. The projects page guards for it. Overloads would make the type say it.
