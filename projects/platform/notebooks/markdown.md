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
| 2 | No site-wide CSP; only raw files and OAuth consent set one | Verified | `content-security-policy` is set only in `code/routes.ts` `rawHeaders` and `oauth/consent.astro`; web middleware sets nosniff, referrer-policy and x-frame-options on the main path only; prerendered /docs and /changelog bypass middleware | 8c2b4975 |
| 3 | User links lack rel nofollow/ugc | Verified | ammonia's default `rel="noopener noreferrer"` | 6e154798 |
| 4 | Allowlist drops picture/source, td/th width/valign/align | Verified | `builder()` allowed no `picture`/`source`; td/th only `style="text-align…"`. Fixed to html-pipeline's allowlist (comparison table below) | 51e00c21 |
| 5 | No alerts, bare-URL autolinks, math, @mention/#123/SHA references in Markdown | Verified | parser options: tables, strikethrough, tasklists, footnotes, YAML metadata only; references only in release notes (`releases/autolink.ts`). All added in the engine; release notes' own pass folded in | 51e00c21 |
| 6 | Not every surface goes through the renderer | Verified | READMEs, `.md` blobs, the Record's status/plan/board/decisions and release notes use the engine. Issue and PR bodies, comments and review comments use a hand-written converter in `apps/web/src/lib/markdown.ts` (paragraphs, fenced code, `` `code` ``, `#n`, `@x`; no emphasis, links, lists, tables or images). Conversations' API is Markdown in and out; the web shows them as `.md` blobs. /docs and /changelog are Astro's own Markdown (trusted, prerendered). Release notes folded in (51e00c21); issue and PR bodies, comments, reviews and review comments through it (apps/gateway/src/bodies.ts, body_html in the page bundles); code highlighting documented in docs/using/markdown.md | b80dedd0 |
| 6b | Code blocks aren't highlighted on any Markdown surface | Found | engine emits `<code class="language-x">` and nothing else; docs set `syntaxHighlight: false`; the file, diff and blame views use the engine's syntect (`highlight.rs`, `.hl .t-*`, `--syntax-*` tokens). Fenced code now highlighted by the same grammars and tokens | 51e00c21 |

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

**Rotating INTERNAL_SECRET** changes k, so every URL minted before it fails its MAC (403 and
the placeholder; the MAC is checked before the cache, so an edge copy doesn't outlive it). What
holds rendered HTML, and so old URLs: the web renders each page per request (the engine renders
READMEs, `.md` files, the Record and release notes on each call; nothing stores the HTML), and
the stranger edge cache keeps a page 5 s. The one longer holder is a REST client's own cache of
`GET /api/v3/repos/…/readme` as HTML: its ETag is the commit and path, not the key, so a client
revalidating gets 304 and keeps showing placeholders until the README changes. Acceptable: a
rotation is rare and deliberate, the page itself heals at once, and the API client is a program
that sees a 403 image, not a reader. If that changes, put the key's id in the ETag's version.

## The site-wide CSP

Astro 7's `security.csp` (stable since Astro 6) writes a `<meta http-equiv>` policy into each
page's head, prerendered pages included, hashing every script Astro emits: bundled scripts and
the inline bootstraps of `client:*` and `server:defer` islands. Hashes, not nonces: a nonce can't
live in the stranger edge cache's copy of a page. Directives (apps/web/astro.config.ts):
`default-src 'self'; img-src 'self' data: blob:; media-src, connect-src, font-src, worker-src,
manifest-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'none'`, scripts `'self'`
plus hashes, styles `'self' 'unsafe-inline'` (style attributes in components, Mermaid's SVG
styles; a style can't run script, and Astro drops hashes from a directive with 'unsafe-inline').

A meta policy can't carry `frame-ancestors`, so the gateway appends a header to every HTML
response from the web UI: `frame-ancestors 'none'; object-src 'none'; base-uri 'none'; img-src
'self' data: blob:`. Appended, not set: OAuth consent's own `form-action` header stays, and each
policy must allow.

Check: tests/ui fails on any console message about a refused resource, on every page it visits
(278 page views, both themes, both widths: none). Test harnesses that injected axe as an inline
`<script>` now evaluate it through DevTools.

## The allowlist, compared

GitHub doesn't publish its sanitizer's allowlist. github/markup's README says only that
sanitizing removes scripts, inline styles, and classes and ids. The nearest documented list is
html-pipeline's `DEFAULT_CONFIG` (gjtorikian/html-pipeline, `lib/html_pipeline/sanitization_filter.rb`
on main, read 2026-12-13), which GitHub's own grew from. Its README says GitHub no longer uses the
gem. GitHub's docs say `<picture>` is supported. So the target is html-pipeline's list, checked
against what GitHub renders, plus GitHub's own markup (task lists, footnotes, alerts, math).

| html-pipeline (main) | githost before | githost now |
|---|---|---|
| elements: h1–h6 br b i strong em a pre code img tt div ins del sup sub p **picture** ol ul table thead tbody tfoot blockquote dl dt dd kbd q samp var hr ruby rt rp li tr td th s strike summary details caption figure figcaption abbr bdo cite dfn mark small **source** span time wbr | ammonia's defaults (a superset of these less picture and source) plus input, label | + picture, source; MathML Core elements (math-core's output) |
| `all` attributes incl. align, valign, width, height, id, dir, aria-*, colspan, rowspan, start, value, open, itemprop | ammonia defaults: td/th align, colspan, rowspan; img width/height/align; p align; ids on headings, div, a | align, valign, width, height, dir, id (prefixed), aria-label/-hidden/-describedby/-labelledby, itemprop on every element, values checked (align words, lengths of digits and %); ol start/type, li value, details open |
| img src longdesc loading alt | src alt width height align | + loading |
| source srcset (media through `all`) | — | srcset (each candidate resolved or proxied), media, type (image/*) |
| a href; name through `all` | href, id | + name, prefixed `user-content-` as ids are |
| no class, no style | style text-align on td/th; class on code, sup, div | no style anywhere (cells get `align`, as GitHub writes them); classes only those the renderer writes: `language-*`, `t-?` tokens, footnotes, alerts, `math-error` |

Left out on purpose: html-pipeline's form attributes in `all` (action, method, enctype, accept…)
mean nothing without form elements; `role` and `tabindex` let content act like page controls.

## Fidelity, in the renderer

- **Alerts**: pulldown-cmark's GFM option parses `> [!NOTE]` and the four others; the renderer
  writes GitHub's shape, `<div class="markdown-alert markdown-alert-note"><p class="markdown-alert-title">Note</p>…</div>`,
  and the page's CSS draws the icon (design note 1: our palette, no thick border on a rounded box).
- **Autolinks**: GFM's extended autolinks (`https://`, `http://`, `www.`, email), in the text
  pass: never inside a link (Markdown's or raw `<a>`) or code; trailing punctuation, an unmatched
  `)` and a trailing entity stay outside, per the spec.
- **Math**: `$…$` and `$$…$$` become MathML Core on the server (the math-core crate, MIT), with
  the TeX kept in `<annotation encoding="application/x-tex">`. No client script, so nothing for
  the CSP to allow, and it renders in every current browser. TeX that doesn't parse is shown as
  written, in `<code class="math-error">`, as GitHub shows it.
- **Code**: fenced blocks are highlighted with the file view's grammars and token classes
  (`highlight::fenced`, the same `t-*` spans and `--syntax-*` colors), so code reads the same in
  a README, a comment and a file (design note 3). At most 128 KiB of a document is highlighted;
  mermaid is left for the page to draw.

## What didn't work

- **A page header under Astro's CSP.** With `security.csp`, Astro sends a server-rendered page's
  policy as a response header (prerendered pages carry it as a `<meta>`), and that replaced any
  `content-security-policy` a page set on `Astro.response.headers`. OAuth consent's
  `form-action 'self' <client>` went that way in 8c2b4975: tests/api/oauth caught it, but only
  after the landing, as I'd run web and ui and not the API suite for a web-only change. Fixed in
  53cf44b6 with `Astro.csp.insertDirective`. A page's own directive goes through Astro.csp, never
  a header; and a CSP change runs the API suite, which holds the oauth checks.
- **Reading a serve failure from its first error line.** A gateway that wouldn't start printed
  `EMFILE: too many open files, watch` first; I took it for the machine and told lead so. The real
  error was further down: I had exported a constant from the Worker's entry module, and workerd
  refuses any export that isn't a handler or class. The EMFILE line shows on healthy starts too.
  Read a serve log to its `wrangler exited` or `ready`, not to its first error.
