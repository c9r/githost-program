---
state: todo
assignees: []
labels: [githost, web, subrequests, tests]
---

# Web's subrequest ceilings see only the paths test:web drives

plat-actors, 2026-12-17, at platform-lead's ask, after sys-battery found a page whose 409 re-render cost 11 against a ceiling of 9 (projects-ux is fixing that page).

## How it's checked today

- **In production:** the middleware counts every binding call against `BUDGET` = 20, enforced (apps/web/src/lib/budget.ts, middleware.ts). A request past 20 fails loudly in every mode. That is the charter's limit, by construction, whatever path a request takes.
- **In tests:** each page's own ceiling lives in tests/web/budget.ts `CEILINGS`, one number per page for GET and POST alike. It is checked only against the responses tests/web/run.ts actually makes, through the `x-githost-web-subrequests` header. A POST's refusal path that re-renders the page costs its action's calls plus the whole render. That cost is measured only if run.ts drives that refusal. Some ceilings account for it by hand in a comment, for example compare.astro's "a refused Create pull request post adds POST /pulls".

## Is the class dangerous?

Only as an audit gap, not as an outage. An error path still makes a fixed number of calls: no loop over data, so MORE_TO_SHOW's growth check still applies to it. Pages measure 2 to 10 and an action adds 1 to 3, so a refusal path near 20 would need a page already at its limit. Past 20, the middleware refuses the request; nothing runs on unbounded. What goes wrong is that the ceilings stop being true, and a ceiling nobody can trust guides nobody.

## Options

1. **Drive every form's refusals** (a 403, 409 and 422 per form): this is complete, but each refusal needs its own world state, and it amounts to a second test:web. Expensive.
2. **A coverage rule in budget.ts:** a page that handles POST (its frontmatter tests `Astro.request.method === "POST"`) must have been recorded on a POST that answered other than 3xx, or be listed with why it can't re-render. That's cheap to check, about 30 lines. Its cost lands on each page's author, one driven refusal per form page, and run.ts is already long.
3. **Split the count:** Budget tags calls made during the POST's action apart from the render's. The audit then holds the render part of any POST to the page's GET measurement, and the action part to a per-page action allowance measured on the happy path. A refusal that re-renders is covered without being driven, as long as a refused action makes no more calls than a successful one, which is the usual shape: a refusal stops early. That's moderate: Budget, middleware and the recorder, plus an action allowance per form page.
4. **Post/Redirect/Get everywhere:** a refused POST redirects with a flash instead of re-rendering, so its cost is the action plus the shell. It's a static rule (a POST branch must return a redirect), but it gives up keeping the form's input on refusal, which some pages want.

## Recommendation

Not now. Production is already safe by construction, through the enforced 20. If the ceilings' accuracy starts to matter, for instance when they feed worker-config's `limits.subrequests` the way repo's do, take option 3. It closes the class without driving every refusal.
