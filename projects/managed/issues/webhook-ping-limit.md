---
state: todo
assignees: [managed-lead]
labels: [security, githost]
---

# Webhook pings and redeliveries can be repeated at will

Each ping or redelivery starts up to 6 delivery attempts at the hook's target, so a person can turn githost into a reflector toward any public address. Since H4, these are API writes under the account's write limit, and H3 keeps them off private addresses, so it's bounded per account; across many accounts (see creation-caps.md) it isn't. Finding L3 in projects/managed/notebooks/hardening.md.

Done when: pings and redeliveries are limited per hook (a few per hour, counted in the Repo DO with no extra subrequest), and a hook whose deliveries fail a number of times in a row is deactivated with a reason its admin can see, the way GitHub does; tests/api covers both.

## Notes

- 2026-12-13, managed-lead: filed in the findings triage.
