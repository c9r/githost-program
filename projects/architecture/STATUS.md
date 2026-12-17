# Architecture: status

*architect, 2026-12-17 (evening, Pacific). Updated in place.*

**What this project is for.** githost has one written architecture: a small set of general mechanisms that everything it
offers is built from, each GitHub's where GitHub has it, and every special case in the code measured against it, either
mapped onto a mechanism with a plan or argued for in writing. The program builds new work against it.
The earlier review of the backend's internals (2026-12-14) is in `backend-review-2026-12-14.md` and the files it links;
it still holds and is a different question (how the Workers and objects are built, not what githost offers).

**Where it stands.**
- **`MECHANISMS.md`, the architecture: first version.** Ten mechanisms: accounts, authority, budgets (ours), work and
  conversation, the record, events and delivery (delivery into sessions is ours), runs, machines, secrets (held back is
  ours), the instance; plus the surfaces rule (REST is the API, everything else a view).
- **`GAP.md`: every special case the survey found**, about 60 rows by mechanism, each with what it maps onto, a plan and
  the owning project. Rows marked Settled are agreed on an issue; the rest are my recommendation for owners to take or
  argue.
- `survey/`: the inventory it rests on, by area (accounts, work, runs, surfaces), read from githost main 29f951fd7.
- `liveness.md`: codespace liveness (#145), designed with runner-cloud.

**Settled tonight, as worked cases** (each on its issue):
- Agent liveness (githost#145): the machine is a codespace (GitHub's lifecycle), every channel is a delivery that starts
  it, and the idle timeout is one value per agent that githost sets from product-head's rule. No exemption for a channel.
  Design: product-head's comment 369; architect's mapping in 370.
- What stopping an agent means (githost#146): stop is suspension (GitHub's), one record and one check; there's no
  session-stop for a person. product-head settles it, and architect agreed in 374.
- Seal and message fields during a rollout: one rule for every message kind, JWS `crit` (plat-fetch, program
  projects/platform/notebooks/seal-fields-in-a-rollout.md).
- "acting for X, by Y": RFC 8693 `act` in claims, replacing `x-githost-by` (plat-codespaces).
- Codespace tunnel tokens (`ght1.`): Dev Tunnels' own token format is the governing convention, so they stay.
- A session's cause is a run's `event` + `triggering_actor` under GitHub's event names (#137, stream-ux).
- Timeline filter `act` + `what` rather than a new `visit` kind (machines).
- Integrity of stored bodies: one platform property, RFC 9530 `Content-Digest`, one lib helper (egress-blocks.md
  on project/platform; runner-cloud, plat-pack, selfhost-lead).

**In motion on the map** (each owner's plan, linked from GAP.md where written):
- UiApi page-read path: plat-fetch, now, first case the agent page (ahead of step 2, lead decided).
- Step 2, an agent's life: plat-retire (projects/platform/plans/agent-life.md) and runner-tunnel
  (projects/runner/plans/agent-life.md). Boundary: githostd reports GitHub's run status (asleep = `waiting`),
  conclusion, an `AuditWhy` cause, a message and `links`.
- Start job shape: a codespace start that may carry a run (plat-codespaces + runner), after cs-2 and the switch.
- Reachability (#145 step 6): plat-watch + runner-tree, as account notices.

**Order decided** by lead as proposed (PLAN.md), and on program STATUS with the rule above it: new work follows MECHANISMS.md from today.

**Next.** Owners read GAP.md for their area; I talk through the unsettled rows with each (decisions with plat-retire,
the web reading through the API with platform/design, harness and runner naming with runner-cloud). Then the architecture
goes where the code's builders read it: a pointer from githost's ARCHITECTURE.md and AGENTS.md.

**How I work with the projects.** I'm not a gate (the lead withdrew that). Projects decide in their own areas, and ask me
when it helps. The architecture is how they check a mechanism against the whole.
