# Time zones: every moment in the reader's own zone

*(githost/zones, 2026-12-17; goal program#392, from design-head; back-page proposed the design)*

## Where it stands

**Done (2026-12-17):** landed on githost main at `8b6342902241` and checked live on githost.ai after deploy, in Chrome and WebKit at America/Los_Angeles, across 18 pages, signed out on a first view and signed in. No readable time says UTC. With JavaScript off, the server alone wrote Tokyo for `tz=Asia/Tokyo`, Cloudflare's guess from the request's location with no cookie, and relative times on a stranger's cached page. The check scripts are in the zones agent's folder (check/zones.ts, check/server.ts); the results are on program#392.

## How it works

- **Cookie.** `components/LocalTimes.astro`, in Layout's and the front page's `<head>`. Its bundled module script (`rememberZone` in lib/local-times.ts) sets `tz=<IANA zone>` (a year, path /, SameSite=Lax). It's not an is:inline script, because Astro's CSP hashes only the scripts it bundles. The cookie is set after the first page parses; that page is covered by Cloudflare's guess and the rewrite. It isn't a credential.
- **Per request.** The middleware wraps each request in `runInZone` (`lib/zone.ts`, AsyncLocalStorage). The zone is the cookie's if the runtime knows it, else Cloudflare's guess (`request.cf.timezone`), else unknown. `lib/format.ts` reads it through `setZoneSource`, so the only module state is the reader function, never a zone. No subrequests.
- **Formats** (`lib/format.ts`): `moment` gives "Dec 3, 2026, 6:03 AM PST", with the zone named so a guessed zone shows. `clock` gives "6:03 AM PST". `longDate`, `dayOf` and `momentDay` give the day a moment fell on, in the zone. `relative` past 30 days now uses the reader's day.
- **Unknown zone** (a render that may be kept for someone else, a prerendered page): `moment` and `clock` read relative ("3 hours ago"), never UTC. Day formats fall back to the UTC day, unlabeled, for that render only, and the browser then rewrites it.
- **Browser rewrite** (`lib/local-times.ts`): every `<time data-f>` (from `Time.astro`, plus ActivityFeed's island) is rewritten in the browser's zone, text and title, including nodes added later (a MutationObserver). This covers the first page view, a stranger's cached page and a wrong guess from the address.
- **Calendar days never shift:** due dates, the API's YYYY-MM-DD (`shortDate`, `dayWords`), the roadmap's days, the changelog, and a key's chosen "until" day (`longDay`, which keys-form stores as 23:59:59.999Z of the chosen day).

## Caching

- A stranger's cached render (the Pages entrypoint, or the profile cache) runs with no zone. Its output is the same for everyone, so it can't carry one person's zone to another.
- `cacheable` used to require no Cookie header at all. Now it allows a header holding only `tz`, because such a render never reads that cookie. Without that change, every stranger would have dropped out of the cache after their first page.
- Signed-in pages are `private, no-store` as before.

## Found along the way

- The ui tests run the worker in Miniflare with `cf: false`. Its stand-in cf says America/Chicago, so those tests prove the AsyncLocalStorage zone survives Astro's streamed render in workerd. Two assertions now expect Chicago days.
- Chrome's ICU may put U+202F before AM/PM where workerd puts a plain space. The browser rewrite makes the two agree on screen.

## Not done / next

- Agents write "07:00 UTC" in their own statuses (Standing shows them). That's prose, not formatting; raised to design-head on #392 as agent guidance.

- A key's "until" is the end of the chosen day in UTC (`readUntil`). It should arguably be the end of the day in the chooser's zone, which is a keys-form change with an API contract.
- Pages that still format times in their own code should go through `Time` or format.ts. Grep `timeZone: "UTC"`: what's left are calendar days only.
