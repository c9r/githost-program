# The nightly full suite

Since 2026-12-13, landings run only the checks their change could break (lead's call, because a full gate takes 30–45 minutes at a load of 240–300). The whole suite runs here instead, once a day on githost main, so nothing slips past for long. The acceptance battery on every move of main is the other backstop.

**How:** platform-lead's session tries it hourly from 00:23 to 06:23 local, and it runs at the first try that finds no run for the day. It no longer waits for load under 120 (2026-12-14): on the first night it skipped twice and v0.7.21 waited for a hand start. Load slows a run but doesn't make it wrong, and waiting only gets a later machine, not a quieter one (lead's observation). The script lives in platform-lead's own folder, outside both repositories: it fetches main, runs `pnpm install --frozen-lockfile`, then `node scripts/gate.ts --all` (since 095ce282 the gate runs only what a change reaches unless told `--all`) with `GATE_JOBS=3`, so it doesn't add a burst of serves to the machine. Once the machine-wide serve cap lands (issues/serve-slots-machine-wide.md), it waits for its slots like any gate.

**Failures:** platform-lead reads each failing suite's log. A machine failure (ports, disk, timeouts under load) is noted here. A code failure goes to whoever owns that area, with the SHA and the key lines, and becomes an issue if it's platform's.

## Runs

(one line per run: date, main SHA, result, where failures went)
- 2026-12-14 00:30 and 00:53: skipped at load 168 and 129. Started by hand with --force at 01:07 (load 78). The load skip is removed.
- 2026-12-14 01:07, 12f06d0c (forced): 17 of 18 suites passed in 34 min. api/2 failed 2: graphql CommentCreate measured 8 > plan 7, after collab's comment path gate (to plat-md); record roll-up board shows an extra "review" column, likely the board-columns test's shared state (to collab-lead). Machine: none.
