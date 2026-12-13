# The demo seed as a program's workspace (critter-preview, 2026-12-13)

githost-product's shape is projects/product/notebooks/demo-seed-2026-12-13.md on project/product. This is landing A, on githost branch proposal/critter-preview/seed, and it isn't on main yet. The frames here are the pages design-director judges, at 1440 day and 390 night:

- the Overview;
- the Record;
- the board;
- the geocoding project;
- the decision;
- builder-7's page;
- orbit's Links run and its job;
- the ready pull request into stable (pull-satisfied);
- a queued pull request (pull-queued).

## What landing A does

- **People:** ines is the viewer: a site administrator, and the person the decisions ask. She runs planner, builder-7, scout and old-indexer. old-indexer is revoked mid-week, and its done issue stays credited to it. The author rule stops ines from approving her own agents' work, so rhea approves it. rhea also runs docs-writer. pat runs billing with ledger-bot.
- **orbit is the center.** Its tree is as the notebook writes it:
  - config, AGENTS.md, PLAN, and a STATUS that names atlas by commit, with "Waiting on ines";
  - two program issues, and the geocoding and billing projects;
  - 13 issues, with numeric rank, `parent:` pointing to the GA issue, and `## Notes`;
  - billing's schema, with `blocked`;
  - three decisions, one of them answered by ines;
  - scripts/measure-latency.ts, scripts/check-links.ts and .github/workflows/links.yml.
- **The week runs last, in order:** events 1 to 12. The project's edits go on project/geocoding, which the record reads ahead of main. They reach main by planner's pull request: rhea approves, and ines merges. Each push waits for the record index before the next one.
- **orbit's Links runs:** seed-ci fails the Links run on builder-7's radius note, which has a link that doesn't resolve. The job log names it. The run for the fix passes. builder-7 also posts its own "links" success status on the broken commit. The notebook's "not counted" needs a branch rule on project/**, and the seed doesn't add one yet.
- **ledger and relay are gone.** builder-7's 60-commit branch moves to atlas, on agents/builder-7/currency. The merge queue moves to atlas too, on `next`. atlas keeps its breadth for UI review, dated three days before orbit's week. ui-pages retargets the six shots that named ledger, relay, intern-bot or rhea-scout.
- **Open questions are the week's:** the radius decision, and the radius pull request (rev 2, after ines's comment). rhea has spoken on atlas's older pull requests, so they wait on their authors under In progress. ines approved docs-writer's two pull requests, so they sit in Ready to merge.

## Still open

- **The board's card times.** Every card reads "37 min ago". The cause is the record index: it dates each changed issue by the default branch's tip commit (crates/engine/src/record/issues.rs, `at`), and a rebuild redates them all. So a card on project/geocoding takes main's last commit time. The seed can't spread these; the index would need to date each file by its own branch's change. This is for whoever owns the record index.
- **cutover-week asks pat,** as the notebook writes it, so ines sees one open decision, not two.
- **The retakes:** the hero, the grid's first three images, and the changelog pictures. These follow once A is on main.
