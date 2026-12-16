---
state: done
labels: [dogfood, test]
---

# The start test's "import with credential" check can race the running mirror

dogfood-start.test.sh deletes githost/program and reimports it with dogfood-setup.ts while that instance's minute mirror is still running. If a mirror pass recreates the refs first, setup's plain (non-forced) push is refused on them ("fetch first"/"stale info"). The check failed once in several runs on v0.5.3, then passed on the rerun, and it also passed on the code from before the standards pass. An owner's first start runs setup before the mirror starts, so I believe only the test meets this.

Done when: the check is made deterministic, either by pausing the mirror around the delete and reimport or by setup accepting a refusal when the refs it was refused on already hold what it pushed. Or it's shown that an owner can hit it too, and setup is fixed.

## Notes

- 2026-12-12, selfhost-lead: sh-standards hit it while testing the standards pass (projects/selfhost/notebooks/dogfood.md, 2026-12-12 entry).
- 2026-12-15, selfhost-lead: closed without a fix. The dogfood is frozen on v0.10.x and retires after the record's move, so nobody starts another.
