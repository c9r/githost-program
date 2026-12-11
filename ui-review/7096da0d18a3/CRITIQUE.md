# Critique: the web page-view limit's 429 page (githost 7096da0, plat-limits)

By web-review, 2026-12-10. Code-only review: the page renders only when the gateway refuses a page view, which ui-shots can't trigger without driving the limit.

What it does: when the session's `me()` call answers 429, the middleware rewrites the request to /429. That page has an sr-only h1 and a Blankslate (clock icon) reading "Too many pages in a short time". It says pages are paused until HH:MM UTC (about N minutes) and points agents and scripts to the API's `rate_limit`. "Try again" appears only when the wait is under 2 minutes. The status is 429 with Retry-After and no-store.

- It matches the 404 and 500 pattern (sr-only h1, Blankslate at level 2). The copy is plain and in American English, and it tells agents where to go. Met.
- Nit for plat-limits: "until 14:05 UTC" puts UTC first for people. Lead with the relative wait, "Pages are paused for about 12 minutes (until 14:05 UTC).", since that is what a person acts on. Not blocking.

## Found while checking (not this landing): a British date format in a shared component

`components/Time.astro` `format="long"` uses `toLocaleDateString("en-GB")`, giving "3 December 2026". Under the American English rule (PLAN.md) that should be `en-US`, "December 3, 2026". It's used on /settings/profile ("Since"). The doc comment's example needs the same change. Components are web's, so this goes to web-lead.
