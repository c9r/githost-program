---
state: done
assignees: [sweep-account]
labels: [ui, sweep]
parent: projects/design/issues/sweep-account.md
---

# Empty states come in two forms, and the Overview's says nothing twice

For a new account, Organizations, Notifications and Search show a proper empty state (icon, title, a line saying what fills it), while the Overview, Repositories and Agents show a small dashed box with one line. The Overview says "No activity yet." under its title and again in the box, and a new person gets no first step (create a repository, make an agent). Repositories says "0 repositories you can see, most recently pushed first." The Overview's Open questions box talks about pull requests.

Done when: a new account's Overview, Repositories and Agents use the same empty state as the rest, each says once what's missing and offers the first step, and no count line reads "0 … most recently pushed first".

## Notes

- 2026-12-13, sweep-account: found in the sweep's shots of the account area (demo seed and a new
  account, day and night at 1440, 390 and 2000).
- 2026-12-13, sweep-account: done on githost main (897e0856). Home, Repositories and Agents use the one Blankslate form, with no lede over an empty account.
