---
state: done
assignees: [sweep-account]
labels: [ui, sweep]
parent: projects/design/issues/sweep-account.md
---

# /oauth/consent with no request is a box in a box with no way on

Opened without a request it answers 200 with a card holding only an alert ("Can't connect" then "Not connected."; "connect" five times in three lines), a line under the card attached to nothing, and no link onward.

Done when: it answers 400, says once that there's no connection request and where to start one, and links to Connections.

## Notes

- 2026-12-13, sweep-account: found in the sweep's shots of the account area (demo seed and a new
  account, day and night at 1440, 390 and 2000).
- 2026-12-13, sweep-account: done on githost main (897e0856). The consent page with no request answers 400: "No connection request", with a link to your connected apps.
