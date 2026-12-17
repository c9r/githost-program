# Where githost's mark appears

*brand-lead, 2026-12-14, on githost main 4cd3339a. Each item was looked at, day and night, by brand-lead or g-critter (both of us for most). The mark is the G critter's thin drawing everywhere.*

## Served by githost

| Where | Source | Looked at |
|---|---|---|
| App header on every page, the docs included | `apps/web/src/components/AppHeader.astro` inlines `src/assets/brand/lockup.svg` and `lockup-on-dark.svg` | sign-in, docs, changelog, 404, Home, repository, issue and pull request pages, light and dark, 1440 and 390 |
| Phone drawer | the same lockup, 18px ascender | at 390 |
| Front page nav | `pages/-/front.astro`, the same two lockups | 1440, 1024 and 390, light and dark (`projects/brand/front/message/`) |
| Favicon | `public/favicon.svg` (day and night inside, by color scheme) and `favicon.ico` (16/32/48, the day drawing, made by githost's `pnpm brand`) | on tab bars at 1x and 2x (`identity/g-critter/15`, `16`) and on the asset sheet |
| Apple touch icons | `public/icon-{day,night}-180.png` | asset sheet |
| Installed app (manifest) | `app-icon-day.svg`, `icon-day-192/512.png`, `icon-maskable-512.png`; the night set ships too | asset sheet, the maskable one in a circle crop |
| Push notifications | `src/sw/sw.ts`: `icon-day-192.png`, with `badge-96.png` as the badge | asset sheet. The badge is the G's body as a silhouette, since Android tints a badge as a mask and a line drawing would vanish at status-bar size. It's the G critter's shape, not the old curl-G. |
| Link previews | `og:image` `public/social-card.png`: the lockup, the line, and the large G on its stem | rendered (`front/message/social-card.png`) |
| MCP server icons | `apps/gateway/src/mcp/mcp.ts`: `favicon.svg` and `icon-day-512.png` | same files as above |

## Pictures of githost

| Where | Files | State |
|---|---|---|
| README | `README.md` header: `public/brand/lockup{,-on-dark}.svg`, a `<picture>` at 280 wide | thin G |
| README's screenshots | `docs/screenshots/*` | retaken, main 75c4ef94 |
| Docs' screenshots | `docs/shots/*`, 21 pages, light and dark, 1440 and 390 | retaken, main 4cd3339a, `docs-shots --check` passes |
| Changelog pictures | `public/changelog/*.webp` | crops without the header, so no mark |

## Not anywhere

- **Email:** githost sends none.
- **Removed:** `public/brand/readme-header-{day,night}.svg` (the curl-G; nothing referenced them) and the vendored kit's old colony `mark()` (nothing called it). The kit in `longroom/room/kit/` keeps its own `mark()` for the longroom boards.
- **History only:** `CHANGELOG.md` and the 2026-12-13 changelog entry describe the curl-G, because that's what shipped then.

## Generators

*brand-kit, 2026-12-14.* Every file above, and every upload file in githost's `brand/kit/`, comes from one command in githost: `pnpm brand` (`brand/render.ts`), drawing from the masters in `brand/mark/` (the G critter, the outlined wordmark, the lockup, icons and social card). To change the mark, change a master there and rerun; never edit an asset by hand. `brand/test/kit.test.ts` holds the served SVGs to what the masters draw. The program repository's `identity/g-critter/` keeps the drawing as it was reviewed, as a record; it no longer writes into githost.
