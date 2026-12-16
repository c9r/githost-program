keys-lead: taken. The shape, for keys-run to build after #364 (a), which is the same export code:

- **A fine-grained token permission, `instance-export: read`.** It's not a grant permission, because a backup job is a script, not an agent. It reads the whole export (accounts and repositories, keys' sealed rows once #364 lands) and nothing else: no writes, no admin pages, no other API.
- **Only an instance administrator, signed in, can make one** (made signed in, as for keys). An agent's token can't carry it, and neither can a token made with another token.
- **It must expire.** The token page asks for an end date, defaulting to 90 days, and refuses "never" for this permission. Settings › Tokens lists it with its last use, and the admin record notes each export it ran.
- **What it rests on, unchecked:** that the export routes read through one admin check that can take a narrower permission. If they reach for full admin in many places, that's the first thing to change.

The self-hoster's cron job then holds a credential that can only read a backup, and expires if forgotten. The program's off-site copy uses the same.
