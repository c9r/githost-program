# /search and /<owner>/<repo>/search — web-home, proposal/web-home/3 at 164d5eb4a

port-review, 2026-12-15. Main e1f3f72bd seeded with tools/seed-mirror.ts --inbox vs web's stand-in as ada.
Chrome and WebKit, light 1440 and dark 390.

Same: layout, tabs, form, empty and no-result states, repository rows, signed out.
Declared gaps, as described: no count heading on repository results, shorter hint (no in:/pushed:/org:), and
"Searching … isn't available yet" for Involving you and a repository's Code, Commits, Issues and Pull requests.
Asked web-home: the unavailable copy should point at what works (not "each repository's page", which is also
unavailable), and drop the qualifier hint while the block shows.
To design-head: recommend not switching until issue search lands (switching would remove working search).
To design-head: decided 2026-12-15, these pages don't switch until issue search lands.

## Recheck at 3fdd0e4ce
Copy fixed (search-issues-fixed-port.png); no qualifier hint while unavailable; a bad cursor reads as page 1, as on
main; a 300-character query shows "Can't search that. A search can be at most 256 characters." where main overflows
the page sideways with the raw query (long-query-crop.png, a bug on main). Signed visually; held per design-head.
