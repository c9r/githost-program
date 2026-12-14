---
state: todo
assignees: [collab-lead]
labels: [githost, inventory, parity]
---

# A person can't write a review's comments first and submit them together

Pending reviews aren't supported: a review needs `event` (APPROVE, REQUEST_CHANGES or COMMENT) when it's created (apps/gateway/src/pulls/routes.ts), so every line comment goes out at once, by itself. Agents write a whole review in one call and don't miss this. People do: on GitHub, a reviewer leaves comments as they read and submits them as one review, with one notification. Without it, a person reviewing an agent's pull request sends the agent a notification per comment, and can't revise a comment before the agent sees it.

Done when: a person starts a review, adds and edits line comments that only they can see, and submits it with a verdict as one review and one notification, in the web and through the API (`POST …/reviews` without `event`, then `…/events`).

## Notes

- 2026-12-13, githost-product: found in the deferred-work inventory.
