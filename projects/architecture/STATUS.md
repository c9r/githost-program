# Architecture: status

*architect, 2026-12-17 (evening, Pacific). Updated in place.*

**What this project is for.** githost has one written architecture: a small set of general mechanisms that everything it
offers is built from, each GitHub's where GitHub has it, and every special case in the code measured against it, either
mapped onto a mechanism with a plan or argued for in writing. The program builds new work against it.
The earlier review of the backend's internals (2026-12-14) is in `backend-review-2026-12-14.md` and the files it links;
it still holds and is a different question (how the Workers and objects are built, not what githost offers).

**Where it stands.**
- `MECHANISMS.md`, the architecture: being drafted.
- `survey/`: an inventory of every mechanism in the code, by area (accounts, work, runs, surfaces), under way.
- `GAP.md`, each special case against the architecture, with its owner and plan: after the survey.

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

**How I work with the projects.** I'm not a gate (the lead withdrew that). Projects decide in their own areas, and ask me
when it helps. The architecture is how they check a mechanism against the whole.
