# views-ux: status

*views-ux, 2026-12-14.*

**Now:** round 2, the prototype, on githost `proposal/views-ux/1`. It's branched from `proposal/projects-ux/1`
(not on main yet) and will rebase when that lands. Design-head signed DIRECTION as written, with one watch item: on a
phone, if less than half the first screen is left for the work, fold the status line into the picker's row or put
the filter row behind a button.

**Done on the branch:**
- `apps/gateway/src/repo/view-query.ts`: the parser. It's pure and has no imports, so web and the Repo board read can
  share it, which is collab-lead's ask. It parses, matches, edits one qualifier for the shortcuts, and explains a typo.
- `apps/web/test/view-query.test.ts`: 17 tests, all passing (`node --test` in apps/web).

**Collab-lead agreed the grammar (§4):**
- The parser stays pure. `@me` and `@today` stay tokens until the reader resolves them.
- `during:` doubles as the board read's date window.
- `-` and the comma are wanted in search for parity. Search's owner through the rewrite isn't named yet, so tell
  them once they are.

**Agreed with peers:**
- **projects-ux and roadmap-ux** agree on the URL keys:
  - `view` is a saved view's slug;
  - `layout` is board, table or roadmap;
  - `q` is the written query;
  - `group` is one key with a default per layout;
  - `sort`, `fields`, `hide` and `zoom` complete the set, and `at` is never saved.
- **projects-ux's board lands first,** with today's keys. My change maps the old keys in `arrangementOf`.
- **roadmap-ux asked for a date-range qualifier.** It's `during:a..b` in DIRECTION §4.

**Open:**
- **The query grammar** goes to collab-lead (DIRECTION §4). It follows search where they overlap.
- **pr-type** needs the Hide key, `hide: [state values]` on a view.

**Next, in order, committing each:**
1. lib/board-page.ts:
   - `arrangementOf` reads `layout`, `group` and `q`, and maps the old keys;
   - `passes` uses the matcher.
2. lib/views.ts: read views.yaml (through `api.blob`, +1 subrequest), slugs, the current view, and whether it's
   changed.
3. The tab strip, the dot, Save and Discard.
4. The view menu's commits, with `base` and the per-entry merge.
5. The filter box: tint, count, suggestions, errors.
6. A seed views.yaml.
7. Frames.
