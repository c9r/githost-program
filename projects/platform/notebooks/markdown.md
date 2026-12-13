# Markdown: safety and fidelity

*(plat-md, from 2026-12-13. The renderer is `crates/engine/src/markdown.rs` in githost: pulldown-cmark, then ammonia.)*

The owner wants githost's Markdown as safe as GitHub's and as faithful. Order: security first
(image proxy, site-wide CSP, rel on user links), then fidelity (GitHub's allowlist, alerts,
autolinks, math, references), then one renderer on every surface.

## Findings

Each gap platform-lead listed, and the ones found since, with what verified or refuted it and
where it landed.

| # | Gap | Verdict | Evidence | Landed |
|---|---|---|---|---|
| 1 | No image proxy: an external `<img src>` reaches the page | Verified | `rewrite()` returned any non-relative URL as written; `![](https://…)` rendered `src="https://…"` | 8cd12d7d |
| 2 | No site-wide CSP; only raw files and OAuth consent set one | Verified | `content-security-policy` is set only in `code/routes.ts` `rawHeaders` and `oauth/consent.astro`; web middleware sets nosniff, referrer-policy and x-frame-options on the main path only; prerendered /docs and /changelog bypass middleware | pending |
| 3 | User links lack rel nofollow/ugc | Verified | ammonia's default `rel="noopener noreferrer"` | 6e154798 |
| 4 | Allowlist drops picture/source, td/th width/valign/align | Verified (detail pending the comparison) | `builder()` allows no `picture`/`source`; td/th only `style="text-align…"` | |
| 5 | No alerts, bare-URL autolinks, math, @mention/#123/SHA references in Markdown | Verified | parser options: tables, strikethrough, tasklists, footnotes, YAML metadata only; references only in release notes (`releases/autolink.ts`) | |
| 6 | Not every surface goes through the renderer | Verified | READMEs, `.md` blobs, the Record's status/plan/board/decisions and release notes use the engine. Issue and PR bodies, comments and review comments use a hand-written converter in `apps/web/src/lib/markdown.ts` (paragraphs, fenced code, `` `code` ``, `#n`, `@x`; no emphasis, links, lists, tables or images). Conversations' API is Markdown in and out; the web shows them as `.md` blobs. /docs and /changelog are Astro's own Markdown (trusted, prerendered). | |
| 6b | Code blocks aren't highlighted on any Markdown surface | Found | engine emits `<code class="language-x">` and nothing else; docs set `syntaxHighlight: false`; the file, diff and blame views use the engine's syntect (`highlight.rs`, `.hl .t-*`, `--syntax-*` tokens) | |

## The image proxy

**Shape.** The renderer rewrites every external `img src` to `/-/img/<mac>/<b64url(url)>`: mac is
the first 16 bytes of HMAC-SHA-256(k, url), k = HMAC-SHA-256(INTERNAL_SECRET,
`githost/image-proxy/v1`). The engine and the gateway both derive k (the dispatch-token pattern),
so only the renderer mints URLs and rotating the secret rotates k. A protocol-relative `//x` is
https; any other scheme loses its `src` (the image shows its alt text). A cross-language test
vector is pinned in both `markdown.rs` and `apps/gateway/test/imageproxy.test.ts`.

**The route** (`apps/gateway/src/imageproxy.ts`): verify the MAC in constant time (403 and a
placeholder otherwise, no subrequest); Cache API match; fetch with `redirect: "manual"`, at most
three hops (the image and two redirects), each hop checked against the webhook target rules
(`hooks/target.ts`: no loopback, private, link-local or local names); a request built fresh,
so no cookie, referer or authorization of the viewer's goes out; 10 s timeout; status 200 only;
type allowlist (png, jpeg, gif, webp, avif, apng, bmp, ico, svg+xml); 5 MiB cap, checked on
Content-Length and again while reading; Cache API put under waitUntil. max-age is the upstream's,
held within 60 s and a day (no-cache/no-store/private → 60 s). Responses carry nosniff,
`CSP: default-src 'none'; img-src data:; style-src 'unsafe-inline'; sandbox`, CORP same-origin,
referrer-policy no-referrer: an SVG opened directly runs nothing.

**Refusals** answer with the status that says why (403 unsigned or private address, 404, 413,
415, 502) and a 150×22 outlined "Image unavailable" SVG (mid gray, readable in both themes),
with `x-githost-image-refused: <why>`. Browsers draw an image body on an error status.

**Subrequests.** Cloudflare's limits page: Cache API calls "share the same quota as
subrequests", and "each subrequest in a redirect chain counts against this limit". So the
route counts match and put itself (the budget's ambient counter catches the fetches): hit 1,
miss 3, worst case 5 (match, three fetches, put). Ceiling `GET /-/img/{mac}/{url}: 5` in
tests/api/budget.ts; the worst case is driven in the gateway test.

**Tests reach no network**: `tests/images/service.ts` is an image host stand-in (images,
an HTML page, a 5 MiB+1 stream, redirect chains, 404, and a log of what each request carried),
routed as `https://images.test` through the Workers pool's outboundService, and runnable on
loopback (`--port N`) for a local serve with `IMAGE_PROXY_PRIVATE_TARGETS=allow`.

## What didn't work

- (none yet)
