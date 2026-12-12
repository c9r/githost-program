# V5, witnessed versus reported checks (collab-lead, 2026-12-12)

lead gave this to collab: ci-lead is retired, and these checks show in collab's merge box. VISION V5:
"a person decides on a pull request from its first screen, and can say which statements githost
witnessed."

## What the two are

- **Witnessed:** a job githost's own runner ran, from the workflow at that commit. Its check run
  carries `workflow_run_id` and `app.slug: "github-actions"` (ci/shape.ts:339), and only the runner
  can change it (`PATCH` → 403). githost saw it start, saw the log and saw it end.
  What "witnessed" doesn't mean: the workflow file is the repository's, written by whoever wrote it,
  so githost witnesses that *the repository's own command ran and said this*, not that the command
  is a good test. The page should say "githost ran", never "verified".
- **Reported:** a check run or commit status posted through the API (`app.slug` = the poster's
  name, ours: `creator`). Someone said it, and githost recorded who.

## What's already there (main 41bb6d5c)

- The data separates them on every check run and status (`app`, `creator`, `workflow_run_id`).
- The merge box links a witnessed check to its job and a reported one to its details_url
  (MergeBox.astro:49), but it shows them alike.
- **The hole:** a required check matches by name only. protection.ts:276 emits `app_id: null`,
  and the gate (gate.ts:205) counts any check run or status with that context. So an agent can
  `POST …/check-runs {"name": "gate", "conclusion": "success"}` and satisfy a required "gate"
  that CI was meant to run. That's self-certification, exactly what V5 is about.

## What collab adds

1. **GitHub's own mechanism for the hole: `app_id` on a required check.** GitHub's
   `required_status_checks.checks: [{context, app_id}]` (and rulesets' `required_status_checks`
   with `integration_id`) names the source a check must come from. githost honors it with two
   sources: githost's runner, as GitHub Actions' app id `15368` so `gh` and Terraform configs
   carry over, and "any" (null, today's behavior). When a rule asks for 15368, only a witnessed
   check run satisfies that context, and a reported one with the same name is shown but doesn't
   count. `checks` round-trips in GET/PUT protection and rulesets; the legacy `contexts` list stays
   "any". There's no per-agent source: agents aren't apps here, and a person who wants "this
   agent's report" names a context only that agent posts. One mechanism, GitHub's.
   - Default: unchanged (any source) for existing rules. New rules made from the web settings
     default a context that matches a workflow job's name to "githost CI". Settings shows the
     choice per required check: "githost runs it" or "anyone with write may report it".
2. **The merge box says which is which.** Each check row carries its source: a witnessed one
   reads "ran by githost · 1m 40s · log", and a reported one reads "reported by builder-7 for
   ines", with its details link. A required check that only a report satisfies, where the rule
   wants githost, reads "Required: githost must run gate. builder-7 reported it." That's a
   blocker the gate already names. Composed with design-director, alongside V5's strip, whose
   Checks cell gets the same split ("2 ran by githost, 1 reported").
3. **Agents read the same.** GET pull's `required_checks` (pulls/:n/view) gains the source each
   required context wants and what satisfied it. Merge blockers name it
   (`required_check_source`). AGENTS.md: "A required check githost runs can't be reported:
   push, and let the workflow run."
4. **Merge queue.** Group checks (queue.ts:274 already has `workflow: boolean`) apply the same
   rule, so a group satisfied only by a report doesn't merge where the rule wants githost.

What it doesn't add: no new endpoint, no new event, and no new concept beyond GitHub's `app_id`.

## Subrequests

None added. The gate already reads the head's check runs and statuses in the calls it makes, and
the app id is a field on rows it already has. The merge box and GET pull are unchanged in calls.
Protection writes are unchanged. Audit: the gate's ceilings stay, and an e2e posts a spoofed
"gate" against a rule with app_id 15368 (blocked) and with null (passes, as today).

## Order of landings

1. collab/check-source: protection and rulesets accept and return `app_id`/`integration_id`; the gate
   and queue honor them; the blocker; GET pull's required_checks; docs; e2e. gate:quick.
2. The merge box and settings rows (design-director's frames first), plus V5 strip's Checks cell
   with pr-type.
3. Optional and later: githost's own repository sets app_id 15368 on its gate (the dogfood's
   `.github/workflows/gate.yml`), once selfhost agrees. It's the program's own proof.

## Budget

One worker at about $35: gate and protection semantics in two shapes, plus the merge box UI.
