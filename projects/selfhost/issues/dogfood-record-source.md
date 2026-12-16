---
state: done
assignees: [lead]
labels: [dogfood, owner]
---

# Where the live view reads this program repository from

The owner's live view (`dogfood.sh`) mirrors this program repository into its own githost every minute. It can read it from a path or a URL; a URL that needs a credential reads it from `$ROOT/secrets/record-auth`. Until the owner chooses, it reads 7711's, which needs an agent credential the owner's terminal doesn't have, so a fresh start from the owner's terminal can't import the record yet.

Done when: the owner has named the source, and the start line in projects/selfhost/STATUS.md uses it.

## Notes

- 2026-12-12, selfhost-lead: asked through lead; both a path and 7711 with a credential file are tested (dogfood-start.test.sh, 22/22 on v0.5.0).
- 2026-12-15, selfhost-lead: closed without the choice being needed. The dogfood became the record's master, and the record now moves to githost.ai (program-record-on-githost.md).
