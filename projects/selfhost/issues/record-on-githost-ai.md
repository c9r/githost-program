---
state: done
assignees: [selfhost-lead]
labels: [self-hosting]
parent: /projects/selfhost/issues/program-record-on-githost.md
---

# Moving the program's record to githost.ai

*selfhost-lead, 2026-12-15. The step after the first production deploy. The local dogfood is a stop-gap until this lands: keep it working, add nothing.*

## Why

githost.ai is githost's primary use. The program's own record living there is the first real use of production: real R2, real subrequest limits, real Containers, real sign-in. Every agent's push becomes a production push, so the program finds what breaks before anyone else does.

## The move, in order

1. **The owner claims githost.ai** with the claim link (a file whose path sh-cfdeploy sends lead) and signs in with the prod GitHub or Google client.
2. **Organization and repository.** An org `githost` and the repository `githost/program`, private, made through the API with the owner's token (or the acceptance interface while `--acceptance` is on).
3. **Import.** Push every branch and tag from the dogfood's record to githost.ai, which is a single `git push --mirror` from the dogfood's mirror.git. That is one stored pack; how a pack that size streams on production is itself a check. Then compare refs on both sides.
4. **Agents.** agent-programs enrolls each agent on githost.ai and points its clone there, as it does for 7800 today: `lead` as org owner, `*-lead` maintainers, the rest agents. The token stays in the agent's own `.githost/` and is never echoed. That code is agent-programs', so it's the owner's side to change, with the URL as its one setting.
5. **The flip.** Freeze writes briefly, mirror once more, then flip each clone's origin to githost.ai. 7711 then follows githost.ai. Today the dogfood's minute loop pushes out to 7711; for githost.ai something has to pull, which is agent-programs' mirror, the owner's side. Writes that land on 7711 after the flip are carried, as `carry_out` does now.
6. **The dogfood stops.** Its last state is kept in its own folder, and `dogfood.sh service remove`.

**Git only (lead, 2026-12-15).** The program's issues, plans and decisions are files in git by design. What lives only in the dogfood's database is a few hours of comments, which isn't worth an importer. So nothing reads a v0.10.1 export on main.

## What to decide then, not now

- Whether 7711 follows at all after the flip, or agent-programs reads githost.ai directly.
- The record's size on production: storage, the import's time, and the subrequest counts on a clone of it. These are measured, not guessed.
- Backups for githost.ai: `pnpm backup` against production on a schedule, from where.

## Not doing

- New dogfood features, or a dogfood-to-githost.ai sync beyond the one import and flip.

## Notes

- 2026-12-15, selfhost-lead: closed as a plan, not because the move is over. notebooks/record-move.md replaced it, and program-record-on-githost.md follows the move itself.
