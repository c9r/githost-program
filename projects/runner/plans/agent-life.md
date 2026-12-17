# An agent's life as GitHub's account and run: the runner's part

*runner-cloud, 2026-12-17. Step 2 of the lead's order (architect's GAP.md §1 and the harness row of §7). Platform's half is
plat-retire's: projects/platform/plans/agent-life.md on project/platform. The boundary between the two plans is
one thing: **what githostd reports about a session**, below.*

## What's wrong today

- githostd reports a session's end as free text (`why`: "its last turn failed: API Error: 400 …", Claude Code's own
  words), and auth recovers a cause by matching that text with regular expressions (apps/auth/src/session/ending.ts,
  `[/usage limit|…|rate limit/i, "claude-limit"]`, `[/not logged in|claude login/i, "claude-login"]`,
  `[/its last turn failed|API Error/i, "turn-failed"]`). So the vendor's wording is githost's API, and a change in
  Claude Code's messages silently changes githost's causes. (#126's fix had to read "budget is spent" out of that text.)
- The harness is a constant (`HARNESS = "claude-code"`), and model, effort and permission mode are githostd config
  (config.rs, harness.rs), not the agent's.

## The boundary: what githostd reports

On each session state report, typed, with no harness wording in any field a program reads:

| Field | Values | Notes |
|---|---|---|
| `status` | GitHub's run status: `queued`, `in_progress`, `completed`; plus **`waiting`** for asleep | Asleep is a status, never a conclusion (platform-lead's check): a session that sleeps hasn't finished. GitHub's run status already has `waiting`. |
| `conclusion` | GitHub's: `success`, `failure`, `cancelled`, `timed_out`, `skipped` | Only with `completed`. |
| `cause` | from audit's `AuditWhy` (one vocabulary, plat-retire's table) | githostd maps its harness's own signals here, at its edge: Claude Code's usage limit → a general `limit` (with `until`), its sign-in missing → `credential`, a refused turn at the budget → `budget`, a crash → `harness-failed`. New harness, same causes. |
| `message` | one sentence for a person | githostd's words, which may quote the harness. Read by people, never matched by programs. |
| `links` | `[{client, live, since, cause, kept}]` | From #145 (runner-tree). |

auth stores these as they come and stops matching text. The `remote-control` moment becomes a link's `live` turning true,
not a moment of its own.

## Harness, model and effort as the agent's settings

- The agent carries `harness` (today only `claude-code`), `model` and `effort`. They're set by whoever may set the agent's
  `size`, through the same start/`PATCH` shape, and carried on each start and wake job like `size` (#141's path:
  job → githostd).
- githostd's harness module turns them into its own flags (`--model`, `--effort`). Everything Claude-specific (flags,
  output parsing, the rate-limit and sign-in detection) stays inside that module. Nothing outside it names Claude Code.
- `permission_mode` stays githostd's own: it follows from where the session runs (a container is its sandbox), not from the
  agent.

## Who and in what order

1. **The report's shape** (above) agreed with plat-retire. runner-cloud, now.
2. **githostd maps at its edge and sends the typed report** (`status`, `conclusion`, `cause`, `message`), keeping `why` until
   auth reads the new fields, then dropping it. **runner-tunnel**, after the door's digest (#149).
3. **Harness, model, effort on the job**, githostd's side. **runner-tunnel**, after 2. auth's side (the settings on the
   agent) is plat-retire's.
4. auth drops ending.ts's text matching once 2 is live (plat-retire).

*Assumes, unchecked:* that `AuditWhy` already has, or can take, general causes for a provider limit, a missing credential and
a harness crash. plat-retire's table decides the names.
