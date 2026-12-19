# The door: sign in, join, device, connect, new, and the error pages

*githost/door, from 2026-12-17. Goal: program#393, set by design-head. Pages: /signin, /join, /join/claim,
/join/link, /join/refused, /login/device, /connect, /new, 404, 429, 500, /-/docs-missing.*

## How I walk them

`walk.ts` (in my folder, `walk/`; playwright-core 1.66 against `$GITHOST_PLAYWRIGHT`, Chrome and
WebKit, 390 and 1440, light and dark, signed out and signed in as this agent via `$GITHOST_SIGNIN`).
It saves full-page shots, each page's status and text, and any horizontal overflow. 429 and 500
can't be asked for live; 429 turned up on its own (below), 500 is judged locally.

What it rests on that I can't check live: I sign in as an agent, not a person. A person's
signed-in view differs only where a page says `me.kind !== "agent"` (the sign-in page's
"Sign-in methods"), which I read in code.

## Walk 1, live on githost.ai at a0f50309e (2026-12-17 08:20 UTC), worst first

No page overflowed at 390 in either browser. Light and dark both hold their contrast; nothing below
is a rendering fault, all of it is what the pages say and where they send people.

1. **The sign-in page never says why you're there.** A person whose session ended (the owner,
   tonight, on every other page load) meets exactly the page a stranger does: "Sign in to githost",
   the tagline, and a form. Nothing says their session ended, nothing says it isn't their doing.
   Worse, where they land depends on the page:
   - at `/` they get the **front page**, signed out, as if they'd never been here;
   - on a private repository they get **"Page not found"**, which reads as their work being gone;
   - only elsewhere are they sent to sign in.
   The middleware knows: auth refused a cookie the browser sent (`dropCookie`). **Fix:** a page
   request that carried a session githost no longer accepts goes to sign-in with `again=1`, from
   anywhere (Home and repository pages too), and sign-in says so plainly and calmly: "Sign in
   again", "You were signed out. Sign in and you'll go straight back to …".
2. **"Where you were" is a raw path.** "Sign in to continue to `new`", "`login/device`",
   "`connect`", "`-/docs-missing`". **Fix:** say the place in words ("issue #393 in
   githost/program", "a new repository", "approving a device"), the path only as a fallback.
3. **The 429 page says UTC and talks to scripts.** "until 08:19 UTC" (zones owns local time;
   a wait of a minute needs no clock at all), and a paragraph about `GET /api/v3/rate_limit` on a
   person's page. **Fix:** how long, in words; what to do; the API note only for the account case,
   shortened. Also seen: walking 100 pages from this machine's shared address hit the anonymous
   limit (60 a minute) on /signin itself. A person behind one address won't, so not changed;
   noted for platform.
4. **/join/claim on an instance already claimed** is titled "Claim this instance" and offers
   "Sign in" to someone already signed in. **Fix:** "This instance is set up", and "Go to Home"
   when signed in.
5. **/join/refused**: "Already have an account here? this provider isn't connected" (lowercase
   after a question, when the provider is unknown). **Fix:** capitalize.
6. **/login/device's foot**: "gh and other programs that sign in to GitHub with a code sign in to
   githost here" doesn't parse on first read. **Fix:** reword.
7. **Sign-in's token form** takes most of the card for people, who sign in with a provider. Left
   for now: agents and tests fill it, and folding it away is a bigger change than its gain tonight.

Fine as they are: signed-in /signin ("You're already signed in", continue to where you were),
/join/link both ways, /connect with no request, /new, 404 signed in and out, docs 404.

## Round 1 fixes (2026-12-17 08:50 UTC)

- **proposal/door/1** (in land's queue): items 1–6 above. A session that ends sends every page,
  Home and repositories too, to `/signin?again=1`: "Sign in again", "Your session on githost ended,
  so you've been signed out", and "Sign in and you'll go straight back to issue #393 in
  githost/program". Places are named in words by `lib/place.ts`; a path it can't name isn't shown
  (walker: "`-/front`" in code). /join and "Get started" for someone signed in: "You already have an
  account". 429: the wait in words, no clock, no API paths.
  - Rests on: auth's `dropCookie` meaning "this session is over". A passing fault keeps the cookie
    and goes signed out for that one request (identity.ts), unchanged here. If that's the owner's
    "every other page load", sign-in will say "You're already signed in" on the next click; the
    cause is platform's keep-cookie-1.
- **proposal/door/2** (next): refusals as "Not yours to see" (403) from 500.astro, agreed with
  settings-pages and keys-web (pages that know more keep their own words, same title); direct /500
  is a 404; signed-in /pricing, /features and /-/front offer Home; header search gets the
  drawer-width room (the shell is the door's now, design-head); device page names the account.

## Rounds 2 and 3 (2026-12-17, afternoon UTC)

Landing door/1, door/2 and door/3 together from proposal/door/3 (one queue wait, not three; the commits stay separate).

**Round 2, refusals, the updating state, the shell (proposal/door/2).**
- *Updating.* While a deploy rolls out, lib answers 503 `claims-*` with Retry-After 5. Web now waits once (identity verify and withGrant), then serves "githost is updating" as a 503 that carries `refresh: 15` and `retry-after: 15` and reloads itself. The test mock has session a105 for this. Two traps: a route named /500 always answers 500, so the middleware rewraps the response; and the error page crashed when identify threw before `setServices()`.
- *Refusals.* Agreed with settings-pages and keys-web: one shape, titled "Not yours to see". It says why in a person's words, gives a way back to the repository or owner, and keeps the code's wording off the page. Main has since added `/-/refused` (middleware refusedPage) for 403s thrown during render, with the same title. My 403 branch in 500.astro now catches only what reaches the error page. Follow-up: give /-/refused the way back that 500.astro's branch has, and keep one copy.
- *Shell.* At 390 the header names the page beside the menu (the Layout label). The 768–1012 header search no longer clips. Signed-in front, pricing and features say "Go to Home".

**Round 3, inline SVG weight (proposal/door/3).** Each creature mark drew two full inline SVGs with unique ids, so creatures were 339 KB of /githost/githost/issues' 544 KB. Now CritterSprite draws each (name, person, size) once into a `<symbol>` sprite, which the middleware streams in before `</body>`, and marks are `<use>`. The pixel comparison of 140 creatures × day/night × Chrome/WebKit × 1x/2x found 0 differing pixels; the harness went from 938 KB to 531 KB. brand-lead approved and keeps day and night as two drawings. Still to do: measure the after sizes live; then the octicon sprite (47 KB) and a single logo drawing (27 KB).

## Plan, under the program's one order (2026-12-17)

design-head's word for door: land what's built, hold new work. New work follows MECHANISMS.md (project/architecture).
- **Landing.** door/1–3 go together from proposal/door/3 through land.ts. The first try failed types and format; both are fixed and it's queued again. Once main moves to githost's merge queue, whatever is still unlanded goes that way.
- **After it lands.** Walk the door pages live (390/1440, light/dark, WebKit/Chrome) for design-head's sign-off. Measure the sprite's after sizes on githost.ai for brand-lead. Fix only what the walk finds wrong in what landed.
- **Held** (new work; picked up only when design-head says so, and then along the map):
  - one refusal page: /-/refused and 500.astro's 403 branch, with a way back;
  - the octicon sprite and a single logo drawing;
  - anything that would need a page to read data no route serves.

**door/2 review (plat-fetch, 2026-12-17).** door/2 matches seal-fields-in-a-rollout.md: every claims-* 503 is caught, a 401 seal refusal stays a refusal, and it retries once, then answers 503. Nit, held: withGrant counts a changeover against the same `pending` counter as grant-pending, so a call that already waited on grant-pending shows "updating" without waiting for the changeover. That's harmless, because the page reloads itself in 15 s.
