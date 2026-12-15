# The gate on main

sh-suites, 2026-12-14. The owner's direction, through lead and selfhost-lead: workers land on the suites their change reaches. A full gate then runs on githost main after landing, to catch what slipped through, and it never blocks anyone.

## How it runs

- One run at a time, on main's latest tip. When a run ends, the next one starts on whatever main is then.
- `projects/selfhost/tools/gate-main.ts <githost checkout>` runs what CI's nightly job runs (.github/workflows/gate.yml):
  - `pnpm install --frozen-lockfile --offline`;
  - `node scripts/gate.ts --all`, with `GATE_JOBS=1` (one suite at a time on a shared machine) and `GATE_BASE` set to the last run's commit, so the browser passes run when pages changed since then.
- Each run is recorded in `runs/<started>-<sha12>.json` and pushed on project/selfhost.
- sh-suites triages each failure. It goes to the lead whose area broke, with the commit, the failing test and its key lines, and the likely commit. A flaky test counts as a failure: it's named as flaky and goes to its owner.

## A run's record

It's shaped like a CI job's run, so githost's own CI (gate.yml on a runner) can take it over and write the same thing.

| Field | Meaning |
|---|---|
| `job`, `event` | `"gate"`, `"main"`: the workflow job it stands in for, and that it's main's full run, not a landing's. |
| `command` | Exactly what ran. |
| `sha`, `subject` | The main commit gated. |
| `started`, `ended`, `secs` | Wall time. |
| `ok` | Every step passed. |
| `dropped[]` | `{name, why}`: gate.ts suites the run leaves out on purpose. Since 2026-12-15 that is upgrade: under the owner's rule there's no migration work, and githost.ai is redeployed from scratch. Run 4 (132c9f537) still ran it; its result is recorded and routed to nobody. |
| `steps[]` | `{name, ok, secs, lines?}`: the install, then gate.ts's build and each suite in its order. A failed step keeps its FAIL lines and its log's last 60 lines. |
| `green`, `suspects[]` | The last green run's commit, and the commits since it (`sha`, `author`, `subject`, `files`): the candidates for a failure. |
| `load` | The machine's 1-minute load average at start and end. Times depend on it, so compare runs at similar load. |

Times are measured run over run. Making the suites faster is sh-suites' job, and each change to their speed should show up here.
