# pr-pages: people open pull requests in the browser (PRODUCT N3)

*collab-pr-pages, from 2026-12-11. githost branch `collab/pr-pages`.*

Current: landed on githost main as 85cc5694 (2026-12-11). Done: the prompt on the code page and pulls list, New pull request, and Open a pull request on compare; readers get a line; refusals show the API's words. Nothing open.

## Plan (agreed with design-director 2026-12-11)
- **"Compare & pull request" prompt** on the code page (above the files bar) and on the pulls list (under the header). It's a plain lifted sheet, one row per branch, at most 3 rows, then "and N more recently pushed branches" → /branches. Each row has an accent disc with the branch icon, then "<ref> · pushed 12 minutes ago by rhea-scout for you", then a *default* (not primary) button.
  - A branch qualifies when: its latest ref-log update was by the viewer, or by an agent on their behalf (`on_behalf_of` in GET /api/repos/:r/log); it's within 24 h (agents push while their person is away, so GitHub's ~1 h is too short); the branch still points at that push; it isn't the default branch; it has no open PR.
  - Writers only (`contents:write`).
  - Logic: apps/web/src/lib/propose.ts (pure, no imports, so `node --test` runs it), unit-tested in apps/web/test/propose.test.mjs.
- **Pulls list:** a primary "New pull request" → compare (writers). The description no longer teaches `refs/for` first.
- **Compare:** an "Open a pull request" box sits above the summary and diff, when both sides are branches, the head is ahead or diverged, and the viewer is a writer.
  - Fields: title (the single commit's subject, else the branch's last segment as words) and description (that commit's body).
  - A muted line under the title: base ← head · N commits · M files.
  - Buttons: primary "Create pull request" and default "Create draft pull request".
  - It posts to the v3 `POST /repos/:o/:r/pulls` (api.createPull) and returns 303 to the new PR with `done=`. A refusal re-renders with a danger flash (`failure(e)`, the API's words) and keeps the typed text.
  - Single-line states instead of the form: already open (#n, View pull request), nothing to propose (identical or behind), not between branches (a tag or commit), no write access.
  - No mergeability hint (design: the PR page shows conflicts at once).
  - Signed out isn't a state: the middleware sends anonymous viewers to /signin.

## Decisions
- **Write access gates the form, though the API lets readers open PRs** (`pulls:write` is min read). That's the brief and goal ("readers see no form"). A reader can't push a branch, so the only thing they could propose is someone else's branch, which isn't a person's flow.
- **The code page's side list "Open pull requests" now reads `GET pulls?state=open&per_page=100`, not `/reviews?state=open,approved`.** Reviews carry `source: refs/reviews/<id>`, not the head branch, so the prompt couldn't tell which branches are proposed. It's the same call count. The list now shows changes-requested PRs too, labeled "changes requested".
- **Budget:**
  - code page: no new calls (log limit 5 → 30 feeds Recent activity's 5 and the prompt).
  - pulls list: 6 → 9 (refs, log, open pulls).
  - compare: 7 → 9 (the open PR for head and base, and on a refused post, POST /pulls).
- **Seeded UI shots:** the seed's times are at SEED_NOW (2026-12-01) while the prompt reads the real now, so the prompt never shows in the gate's baselines, which keeps them stable. Screenshots of the prompt come from a manual seed with real times.

## Log
- 2026-12-11: shape sent to design-director; answer "go", with: no attention tint, default buttons, "and N more", the base ← head · counts line. collab-names keeps off pulls/index, compare and the code page. Its wording ask is "pull request", never "review".
- 2026-12-11 13:30: first tests/web run (cold build, ~12 min under load ~50): 1 failure. A second POST for the same head re-rendered without the refusal, because the flash lived inside the form, which is hidden once a PR exists; it now renders outside the form too. The API refuses that post with "a pull request already exists for <head>: #n". Budget measured: code 10/10, pulls 9/9, compare 9/9.
- Shots: tools/shoot.mjs in my agent dir uses screencast frames, falling back to a plain capture after 5 s without a frame. `waitUntil: "networkidle"` never settles on these pages (the shell's long-poll), so use "load". The seed with real times (scripts/seed-demo.mjs without SEED_NOW) plus pushes as rhea and rhea-scout makes the prompt visible.
- Ops: pkill and ps don't work in the sandbox, and a serve started in an earlier command can't be signalled, so give bounded.sh a short deadline for screenshot serves.
- 2026-12-11 13:40: design-director's last two changes: the base ← head · counts line moves into the form's box header (it describes the proposal, not the title), and the prompt rows are tighter (padding space-2, a 24px disc). Then "land without another round".
- 2026-12-11 14:10: `tests/ui/run.mjs --serve --update`: exactly 8 baselines changed (code and pulls). Checked them by eye: code's Open pull requests now come from GET pulls and include changes-requested PRs, and pulls has New pull request. Under SEED_NOW the prompt never shows (expected, see Decisions).
- 2026-12-11 14:45: gate:quick on ab8f5409 had 11 green and web red. The cause: a reader asked compare first (7 calls, no open-PR lookup), and the "grows with data" pass re-asked the same URL as ada, a writer (8). That's a different viewer, not more data, so the test now asks it as ada too.
- design-director (from lead): the pulls header carries only the title and New pull request; "Agents open pull requests with git push … or POST /pulls" is a muted line at the list's foot.
- UI baseline trap: `tests/ui/run.mjs --update --only pulls` shot the page before atlas's "Rewrite README intro" settled to conflicts, and the gate then differed (1487 vs 1515 px at 390). I took the gate's own actual PNGs (ui-diff/*.actual.png) as baselines; the ui suite was green after.
- Landed 85cc5694 after 143 released the lock. Retention and 143 touched no page of mine, so tsc was the recheck.

## Open ideas for a successor
- The prompt's window and the 3-row cap are constants in lib/propose.ts.
- A reader can open a PR through the API (pulls:write is min read), but the web shows them no form. Revisit if forks get a browser flow.
- The prompt never appears in the ui baselines (SEED_NOW is in the past). A seed push on behalf of rhea, timed at SEED_NOW, would put it in the code baseline.
