# /settings/agents: web-account/4 1f5a1e9a0 against main cd3b3cf4a

port-review, 2026-12-15. Routes: `routes/settings-agents.json`, seeded with `seed-mirror.ts --org --agents`. The port is
web's stand-in, which doesn't record writes: after create or restore its list doesn't change (web-account confirmed
that the real page re-reads the list after the action). Main keeps its state from route to route, so its later create
shots show "login taken", and its list keeps the scribe agent made earlier.

Same as main: the list, the Revoke… and Restore… confirms and their posts, signed out, and /orgs/acceptance/people (order fixed in /4).

Differences:
- Fix (web-account/6): at 390 the new-agent footer's longer copy sat beside the buttons, in a five-line column
  (agents-new-dark-390-*.png). web-account brought over main's .set-foot rule.
- (a) The token is shown at once, in the POST response, instead of redirecting to the tokens page's New token form.
  design-head accepted it with main's default: 90 days, default scopes, "Expires <date> · change it in Tokens".
  The expiry matches already. The scopes are auth's (FIRST_TOKEN, RESTORED_TOKEN, plat-retire), and the page
  doesn't switch until they match.
- (b)–(d): copy on the footer and the revoke and restore confirms. Accepted.
- (e) Previous/Next paging landing on #agents-h, per the paging decision. (f) Created time instead of repositories and
  activity (gap agent-activity). Accepted.
