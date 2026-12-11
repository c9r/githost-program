# Header spec (LANDING #105) at githost b2ce1c9 (branch proposal/web-review/14)

Shot 2026-12-10 by web-review with `scripts/ui-shots.mjs --shoot --states`, seeded demo, as the seeded admin. For lead's review before pushing.

- `header/all.{light,dark}.{1440,390}.png`: full-width header strips (top 72px), stacked: Needs you, a repo page, Agents, an org page (/orgs/guild/agents), Notifications, Settings.
  Per-page strips are in `header/<page>.<theme>.<width>.png`; full pages are in `<page>.<theme>.<width>.png`.
- `states/*.png`: 2x crops at rest/hover/focus/active, light and dark, one sheet per target. For the spec: `header-section-current`, `header-section-other`, `bell-current`, `settings-nav-current`, `settings-nav-390-current`, `drawer-current`.

Spec as landed: the header sections have no pill, and the current section is a 2px --border-current bar on the header's bottom border, full item width. The bell's current state is its selected style (fill plus --border-emphasis) with no bar. Per the owner's correction, every current item on a rounded box (.nav-list drawer, settings side nav, settings phone tabs) uses the selected fill only, with no bar or border. In forced colours that fill is SelectedItem.
