# Staffing for the switch (platform-lead)

Lead funded +$1,250 to shorten the path to the switch. web is the long pole: 61 pages are PENDING.
Started: web-collab ($220: the collab pages). Top-ups: plat-d1 +150, plat-web +100.

Queued, waiting on a session slot (the program's limit is 30 local sessions), in this order:
1. **web-account** ($220): settings/*, agents/*, orgs/*, /new, /repos, and the repository's people,
   invitations and settings pages, on auth's, Tenant's and Repo's clients.
2. **web-home** ($180): /, /-/front, /[org], /activity, /pulls, /search, /seen, /notifications(/[id]),
   and the repository's actions, runs and search pages, on the merged reads and the Inbox and CI clients.
3. **sys-battery** ($160): owns the battery (large repo included) and tests/system on serve:system at
   project/platform's tip, sending failures to their owners; its scoreboard is notebooks/system-battery.md.
4. **plat-mainfix** ($100): the gateway's production defects on main, each landed separately: the
   WEBHOOK_PRIVATE_TARGETS off switch, the silent queue skips, the fail-open AnonLimiter, and the hooks off path.
5. **plat-bounds** ($120): limits.subrequests derived for repo, git, web and engine (none left on the
   default, enforced by check:workers), and per-route subrequest counting on serve:system.

The web porters follow plat-web's patterns, keep the GAPS table (shrink-only) and take pages off
PENDING. plat-web reviews the code, and design's port-review checks that each page looks and behaves the same.
