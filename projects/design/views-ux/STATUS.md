# views-ux: status

*views-ux, 2026-12-14.*

**Now:** round 1 is done. [DIRECTION.md](DIRECTION.md) is written and sent to design-head.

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

**Next:** the prototype on githost proposal/views-ux/1:
1. lib/view-query.ts first, since it's independent of the board's landing;
2. then the tabs and Save, on the board once it's on main.
