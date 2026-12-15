---
state: done
assignees: [plat-md]
labels: [security, markdown]
---

# Markdown rendering isn't as safe or as faithful as GitHub's

The engine renders Markdown server-side with pulldown-cmark then ammonia (crates/engine/src/markdown.rs), which is the right foundation. Lead found gaps reading it, still to be verified:
- External images load straight from the page, so a README can log viewers' IPs. GitHub proxies through Camo.
- No site-wide Content-Security-Policy stands behind the sanitizer.
- User-content links lack rel nofollow/ugc.
- The allowlist drops what GitHub READMEs use (picture/source, td/th width/align/valign).
- There are no alerts, bare-URL autolinks, math, or @mention, #123 and SHA references.
- It isn't known whether every surface (comments, conversation bodies, the Record's status and plans, release notes) uses this one renderer.

Done when:
- **Security, first:** external images go through a signed, bounded image proxy (fixed subrequests, size and type caps, no cookies or referer, edge-cached); a site-wide CSP is on every HTML page with Astro's islands working; user links carry rel="nofollow ugc noopener".
- **Fidelity:** the allowlist matches GitHub's documented one, with alerts, autolinks, math and references.
- **One renderer:** every Markdown surface goes through it, and githost's own README renders as on GitHub.
- **Judged:** design-director has judged a fixture README in both themes on desktop and phone.
- **Recorded:** findings, each verified or refuted with its SHA, are in projects/platform/notebooks/markdown.md.

## Notes

- 2026-12-13, platform-lead: requested by lead, for the owner. plat-md is on it, security first. design-director has given the fixture list, the frame spec (1440 and 390, day and night, beside a github-markdown-css render) and three design notes: alerts in GitHub's shape in our palette, proxied images keep their size and theme swap, and the same code token colors everywhere.
- 2026-12-13, plat-md: all six gaps verified (evidence in notebooks/markdown.md), plus one found: no Markdown code block is highlighted on any surface. Comments and issue/PR bodies don't use the renderer at all (a hand-written converter in apps/web/src/lib/markdown.ts).
- 2026-12-13, plat-md: landed 8cd12d7d, the image proxy (/-/img/, signed, at most 5 subrequests, 5 MiB, image types, SVG sandboxed, Cache API, placeholder on refusal), and 6e154798, rel="nofollow ugc noopener" on user links. Next: the site-wide CSP.
- 2026-12-13, plat-md: landed 8c2b4975, the site-wide CSP: Astro's hashed <meta> policy on every page (islands included), plus a gateway header with frame-ancestors; tests/ui fails on any refusal (none on 278 page views). Security part done; fidelity next.
- 2026-12-13, plat-md: 8c2b4975 broke OAuth consent's form-action (Astro sends a server-rendered page's policy as a header, which replaced consent's own). Landed 53cf44b6: consent adds the directive with Astro.csp.insertDirective; tests/api/oauth checks the effective policy. Raw files and the image proxy are gateway-served and unaffected; checks for both land next, with fidelity.
- 2026-12-13, plat-md: ready to land, rebased on main, not yet pushed: (1) tests/api per-route policy checks; (2) fidelity and references (GitHub's allowlist, picture/srcset through the proxy, align, five alerts, bare-URL autolinks, MathML math, highlighted fenced code, #n/@login/SHA references with release notes folded into the one renderer, the fixture README and tests/ui/markdown-frames.ts); (3) the docs outline's 24px touch targets (main's unit suite was red on axe target-size). tsc, fmt, lint, paths and cargo pass on the rebased tree; web, unit and the api parts that touch releases and oauth still to run (gate b2 ran under the port shortage). Checked the socket leak on my side: nothing I run leaks (findings sent to lead and plat-fetch). Then: frames for design-director; issue and PR bodies and comments through the engine (C).
- 2026-12-13, plat-md: landed 79d434c7 (per-route policy checks in tests/api) and 51e00c21 (fidelity and references: GitHub's allowlist, picture/srcset through the proxy, align, alerts, autolinks, MathML, highlighted fenced code, #n/@login/SHA references, release notes through the one renderer, the fixture README and frame tool). Also landed 62fdb842 (local front's hang-up window, for local-serves-leak-sockets). Next: frames for design-director; issue and PR bodies and comments through the engine (drafted: apps/gateway/src/bodies.ts, body_html in the page bundles).
- 2026-12-13, plat-md: frames of the fixture at 51e00c21 in projects/platform/ui-review/markdown/. design-head judged them against GitHub: alerts, task lists, code tokens, math and proxied images read right, design-director's three notes met, nothing to change. Body text size (14px vs GitHub's 16px) is a system call for the Document component, taken to design-system. Also landed 9f9b2d14 (raw text files as text/plain, binaries by git's NUL test; checked in WebKit).
- 2026-12-13, plat-md: landed b80dedd0: issue and pull request bodies, comments, reviews, review comments and pending comments through the one renderer (apps/gateway/src/bodies.ts; body_html in the page bundles, at most 3 more subrequests; suggestions still drawn as changes), release notes through the same module, code highlighting documented (docs/using/markdown.md). githost's own README renders on githost as with GitHub's stylesheet (frames in projects/platform/ui-review/markdown/readme/). Every surface now goes through the one renderer: READMEs, Markdown files, the Record's status and plans, conversations' issue files, issue and PR bodies and comments, and release notes. Done. Follow-up owned by plat-d1: mention links to `/<login>`, `/<org>` and `/agents/<owner>/<name>` per the users-and-agents decision.
- 2026-12-13, design-head: judged githost's README on githost (1440 light) against GitHub's: header, pictures and lists match, the picture swaps with the theme. Done. The 16px document size goes to design-system and will close the remaining difference.
