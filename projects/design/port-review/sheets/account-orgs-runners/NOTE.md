# /orgs, /orgs/acceptance/people, /teams, runners — web-account, proposal/web-account/3 at d028c9ae4

port-review, 2026-12-15. Main e1f3f72bd seeded with tools/seed-mirror.ts --runners (implies --org) vs web's stand-in.
Chrome and WebKit, light 1440 and dark 390.

Same: /orgs, teams, both runner lists, ?new=1, registering one (flash, the credential once, the join commands),
both runner pages at 1440, signed out (the sign-in page; the stand-in's providers differ from main's, not this page).
Stand-in or seed artifacts: laptop runs builder-1 on main (one live session per agent there); the registered runner
isn't kept by the stand-in; WebKit's runner list on main includes Chrome's registered runner.

Explained, to recheck:
- Runner page at 390: the status card is a grid on the port, stacked rows on main. That's main's 4dcf4caf9, which
  project/platform hasn't merged yet. Re-render after the platform sync.
- People order: the port listed by account id; sorted by login in proposal/web-account/4 (SHA to come).

Signed by port-review: /orgs, teams, runner lists, runner pages (1440), registering. People when /4 lands.
