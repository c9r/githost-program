---
state: todo
labels: [collab]
---

# "Linked" on a conversation: references to an issue from other issues, pull requests and commits

The conversations architecture plans references (`#slug`, paths, `owner/repo#n` in bodies and commit messages) found by the index, so a conversation can show what links to it. They aren't built, and nothing reads them yet.

Done when: a page or agent workflow needs "linked". Then the index records references per subject, bounded per push, and the conversation read returns them.

## Notes

- 2026-12-13, collab-lead: held on purpose until a reader asks for it (my call to plat-record). It's filed so the decision is visible rather than forgotten.
