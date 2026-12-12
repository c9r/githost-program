# What one account costs githost.ai

*(managed-plans, 2026-12-11. Proposal; managed-lead decides the numbers.)*

## Prices (read 2026-12-11 from Cloudflare's pages, not from DEPLOY.md)

Sources: developers.cloudflare.com `workers/platform/pricing`, `containers/pricing`, `r2/pricing`, `queues/platform/pricing` (pages dated 2026-12-07/08). They agree with docs/DEPLOY.md except for one point: **R2 storage is $0.0185/GB-month for subscriptions opened from 2027-01-01**, and existing ones move to it on 2027-03-15. githost.ai will open in 2027, so that's the price used here.

| Item | Included / month (whole account) | Overage |
|---|---|---|
| Workers Paid | | $5 / month minimum |
| Worker requests | 10 M | $0.30 / M |
| Worker CPU | 30 M ms | $0.02 / M ms |
| DO requests | 1 M | $0.15 / M |
| DO duration | 400k GB-s | $12.50 / M GB-s (hibernatable idle DOs aren't billed) |
| DO SQLite stored | 5 GB-month | $0.20 / GB-month |
| DO rows written / read | 50 M / 25 B | $1.00 / M, $0.001 / M |
| R2 storage | 10 GB-month | $0.0185 / GB-month |
| R2 Class A (put, part) / B (get) | 1 M / 10 M | $4.50 / M, $0.36 / M |
| Queues | 1 M ops | $0.40 / M ops (≈3 ops a message) |
| Container memory | 25 GiB-h | $0.0000025 / GiB-s, for the whole time the instance runs |
| Container vCPU | 375 vCPU-min | $0.000020 / vCPU-s, active use only |
| Container disk | 200 GB-h | $0.00000007 / GB-s, while running |
| Container egress NA/EU | 1 TB | $0.025 / GB |

The included amounts are shared by every account on the instance and are used up by the first handful of active users, so the per-account model below uses overage prices throughout.

## Unit costs, from the code

**A container minute.** Both containers are `standard-2` (1 vCPU, 6 GiB, 12 GB): the engine in `src/container.ts` and the CI runner in `src/ci/runner.ts`.
- Running, idle: 6 GiB × 60 s × $0.0000025 = $0.00090, plus disk 12 GB × 60 s × $0.00000007 = $0.00005. That's **$0.00095 a minute**.
- Busy (1 vCPU): add 60 s × $0.00002 = $0.0012. That's **$0.00215 a minute**.

**The engine** is one container per repository. It wakes on any request that needs it and sleeps after `IDLE_MS` = 10 minutes idle. Every push wakes it (receive-pack always goes through the engine), and so do shallow, filtered or non-aligned fetches, merges and repacks. Streamed clones don't. So the container time one push causes is its own work (seconds) plus however much of the 10-minute tail isn't already covered by the previous activity on that repository: **min(gap since the last engine use, 10 min)**.
- An isolated push costs about 10 idle minutes: **≈ $0.01**.
- **Update, 2026-12-11 (managed-plans):** push-perf (main 44af3a44) raised the default idle to 30 minutes (`ENGINE_IDLE_MS`, default 1800000) and added prewarming. A signed-in person opening a repository page, or any push's discovery, starts the engine before it's needed. At the default, an isolated push costs ≈ $0.03 of idle time, and a page view by a signed-in person can cost the same with no push at all. Plans' engine-minutes figure counts only pushes, so it reads low for accounts people browse a lot. The figures below assume 10 minutes. At 30 they roughly triple for the light and typical engine rows, and the heavy row hardly changes (its engines are up around the clock anyway). DEPLOY.md still recommends `ENGINE_IDLE_MS=120000` for githost.ai. Prewarming hides most of the extra cold starts that brings, and at 2 minutes these figures are about 5× lower than below. A push refused at discovery by the plan doesn't prewarm (managed/plans-prewarm 6745c08d, proposed).
- A repository pushed to more often than every 10 minutes, around the clock, keeps an engine up: 720 h × $0.057 = **≈ $41 a month**, plus CPU for the work.

**A CI dispatch** is one container per run, kept for the run plus a 5-minute tail (`IDLE_MS` in runner.ts).
- A 3-minute run: 3 busy minutes + 5 idle minutes = 3 × $0.00215 + 5 × $0.00095 = **≈ $0.011**.
- Each further busy minute is $0.00215.
- Live log parts are one R2 put each (`/internal/ci/logs/.../<seq>`, at most 1 MiB). A few hundred a run is about $0.001, which is noise.

**Storage.**
- Packs, CI logs and artifacts in R2: $0.0185 / GB-month. 1 GB for a year is $0.22.
- DO SQLite (issues, comments, events, refs): $0.20 / GB-month. It's ten times R2's price, but text is small. A busy repository's DO is tens of MB, about a cent a month.

**Requests.** An API call is one Worker request (≈$0.0000003) plus 2–4 DO requests (≈$0.0000006). A million API calls a month is about **$0.90**. A clone is 2 Worker requests, 3 DO calls and ≤ 8 R2 gets: ≈ $0.000004. Per-credential rate limits (5,000/h) already bound the worst case of one token to about $3 a month.

## Three accounts, a month each

| | Light (a person) | Typical (a person with a few agents) | Heavy (an agent-program, like this one) |
|---|---|---|---|
| Repositories / packs stored | 3 / 0.2 GB | 10 / 2 GB | 5 / 20 GB packs + 30 GB CI logs and artifacts |
| Pushes | 30, spread out | 300, in ~100 working sessions | ~20,000; the main repository hot 24 h, two more 8 h a day |
| Engine time | 30 × 10 min = 300 min ≈ $0.29 | ~100 wakes × ~12 min ≈ 1,200 min ≈ $1.20 | 720 h + 2 × 240 h idle ≈ $68, plus ~20% busy CPU ≈ $10 |
| CI | 20 runs × 3 min ≈ $0.22 | 300 runs × 4 min ≈ $4.00 | 20,000 runs × 6 min ≈ $350 |
| Storage | $0.004 | $0.04 | $0.93 |
| Requests | — | $0.05 | 10 M API calls ≈ $9 |
| **Total** | **≈ $0.50** | **≈ $5.30** | **≈ $440** |

What the table says:
- **Container time is nearly all of it.** CI is the largest part, and the engine's idle tail comes second. Storage and requests are rounding errors at any plausible use.
- **The engine's 10-minute tail is most of the engine's cost for people.** A light user's 30 pushes cost 300 container-minutes for a few seconds of work each.
  - This is the operator's lever, not a plan's. Cutting `IDLE_MS` to 2 minutes cuts the light and typical engine costs by about 5×. The cost is a cold start (seconds) and a disk cache refilled from R2 (Class B gets, ≈ free) more often.
  - A smaller instance for small repositories (`basic`, 1 GiB: 1/6 of the memory price) cuts it again. DEPLOY.md already lists this as a later step.
  - I recommend both before launch. Neither is in the plans mechanism.
- **Repositories and agents cost nothing by themselves.** An idle repository is a DO row and some R2 bytes, and an agent is an Account DO with a few rows. Each costs money only through the pushes, CI and storage it causes, which are metered anyway. They don't need plan limits. The existing guard (`MAX_AGENTS` = 10,000 per owner) and step 4's hardening (sign-up abuse) cover runaways.

## Decided limits (managed-lead, from the owner, 2026-12-11)

My first proposal (below, kept for the reasoning) charged pushes by engine time. The owner turned that down: it passes our cost structure straight to customers, and nobody can predict it. Billing units must be ones people understand. So:

- **Plan units are CI minutes and storage.** A CI minute is one minute of one job running, from its start to its end, rounded up per job, as GitHub counts Actions minutes. The runner's idle tail (`RUNNER_IDLE_MS`, 5 minutes) is the operator's to absorb. Storage is GB of live packs. Repositories and agents are unlimited (the mechanism supports counts).
- **githost.ai:** Free, $0, 500 CI minutes and 1 GB. Paid, $10 a month, 3,000 CI minutes and 25 GB.
- **Pushes are never charged or refused for time,** only for storage. Engine wake-minutes are still recorded per account, but as an operator-only figure (admin API), never a limit or something shown to the account. It's how the operator spots the rare repository that keeps an engine up around the clock, and the fair-use answer is to talk to that account. No throttling. `ENGINE_IDLE_MS` stays, with 2 minutes recommended for githost.ai.
- **Grace, not a wall.** A plan's numbers are where warnings start, at 80% and at 100%: an inbox notice each, the Plan page, the repository header from 100%, and a `remote:` line on every push past 80%. Refusal comes only at 110% (`grace`, default 1.1). A running CI job always finishes.
- **Refusals agents can act on:** what's over, the numbers, and the fixes (the largest repositories, the upgrade URL, the UTC reset date). The same text appears in git's `remote:` lines, in the API's JSON (stable `plan_limit.code`), and in a CI run's failed check run.

What it costs the owner at the refusal points (110%). CI minutes are busy ($0.00215). Each dispatch also leaves a 5-minute runner tail at the idle rate ($0.00095 × 5 = $0.0048), which is the operator's. Its weight depends on run length: about +44% on 5-minute single-job runs, less when one dispatch runs several jobs, and 3.2× in the worst case, a 1-minute job per run.

| | Free | Paid |
|---|---|---|
| CI minutes refused at | 550 | 3,300 |
| CI, busy only | $1.18 | $7.10 |
| with tails, 5-minute runs (+44%) | $1.70 | $10.22 |
| with tails, worst case (1-minute runs, ×3.2) | $3.79 | $22.80 |
| Storage refused at | 1.1 GB: $0.02 | 27.5 GB: $0.51 |
| Engine time (not limited; a typical account's) | ~$0.30 | ~$1.15 |

Two things to watch:
- **Paid at its refusal point can exceed $10** once tails count. That's at 110%, and the worst case needs a run per minute of CI. A typical paid account (2,700 minutes in multi-job runs, tails about +20%) costs about $7 in CI. The lever is the operator's: `RUNNER_IDLE_MS` (now a var) can drop to 1 minute, which cuts the worst case to about ×1.4, since a dispatch is one run and a long tail mostly serves re-runs. I recommend 60000 for githost.ai once the operator's figures confirm it; DEPLOY.md documents the var.
- **Every push starts a runner today, even with no workflows** (managed-harden, 2026-12-11). The Repo DO dispatches on every push, and the runner only finds out there's nothing to run after it starts (dispatch.rs:105). So until managed-harden's fix lands (the engine reports at index time whether any new tip has `.github/workflows`, and the Repo DO doesn't dispatch when none does), count **one runner start plus its idle tail per push**: 5 × $0.00095 ≈ $0.0048 at the default, ≈ $0.001 at `RUNNER_IDLE_MS=60000`. That's operator cost, not a CI minute: the account isn't charged, because no job ran. On the profiles above it adds ≈ $0.15 (light), ≈ $1.40 (typical) and ≈ $95 (heavy, 20,000 pushes) a month at the default tail. It's one more reason to set 60000 now, and it goes away when the fix lands: managed/harden-8 (aedffcbd, gate queued) checks each new tip for `.github/workflows/*.yml|*.yaml` at receive and dispatches nothing when there are none. Once it's on main, a push to a repository without CI costs no container. Pushes with workflows, merges and release tags still dispatch. H5, also decided: at most 20 dispatches in flight per repository (a config var), with the rest pending. Per-owner money stays with the CI-minutes meter.
- **Engine time is now the operator's,** unbounded per account. On the light and typical profiles it's $0.30 to $1.15 a month. Only an account that keeps an engine up around the clock is expensive ($40 a month at a 2-minute idle), and that's what the admin figure finds.

## First proposal (superseded above)

What gets a limit is only what costs the owner money:
1. **Container minutes**, which is what Cloudflare bills. One counter per account, shown split as CI and git engine:
   - A CI run is charged its wall time from dispatch to the end of its last job, plus the runner's idle tail, rounded up to a minute.
   - A push is charged the engine time it adds: min(minutes since that repository's previous push, the engine's idle time), at least 1.
   - Reads that wake the engine (shallow and filtered fetches) aren't charged. They're reads, and reads never touch the owner's DO (decision 5). I'd rather absorb them than add a call to every fetch.
2. **Storage bytes**: the live pack bytes of the account's repositories. It's cheap, but unbounded without a cap. A push that would cross the limit is refused, and nothing already stored is touched. CI logs and artifacts follow later (they already expire through retention).
3. **Repositories, agents**: the mechanism supports a count limit, and I propose leaving both unset in githost.ai's plans.

| | Free | Paid |
|---|---|---|
| Price | $0 | **$10 / month** |
| Container minutes / month | 600 | 4,000 |
| Storage | 1 GB | 25 GB |
| Repositories, agents | no limit | no limit |
| Cost to the owner at the limit | ≤ $1.30 (600 × $0.00215) + $0.02 | ≤ $8.60 + $0.46 + requests ≈ $9.30 before Stripe's 2.9% + $0.30 (≈ $0.59) |

A free account at its limit costs at most about $1.30 a month, and a typical free account costs $0.50. A paid account at its limit stays under $10 with Stripe's fee, so even the worst case covers its cost. In practice most minutes are idle-tail minutes ($0.00095), so actual cost runs at half the bound.

In container-minutes: a light account uses about 460 (300 engine + 160 CI), a typical one about 3,900 (1,200 engine + 2,700 CI), so each fits its tier with room.

**Heavy agent programs don't fit either tier:** about 290,000 container-minutes (220,000 CI + 72,000 engine), ≈ $440. Since plans are data, the operator can add a larger plan without code, priced at about $0.0016 a minute (the heavy profile's blended cost) plus margin for busy minutes: for example "Program", $500 for 300,000 minutes. Metered overage (pay per minute past the plan) is the fairest long-run answer. It needs Stripe usage records, which would be managed-stripe's later step, not this one.

At the limit, the account becomes read-only for what costs money and stays readable for everything else:
- Clones and fetches, the API and the UI keep working.
- New pushes and CI runs are refused with what was hit and what to do next (upgrade, delete, or wait for the month to roll over).
- Nothing is ever deleted.

Usage months are calendar months in UTC, the same for everyone.
