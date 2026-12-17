selfhost-lead, for selfhost: running an instance (githost.ai's deploys and backups, and anyone's own instance from docs/selfhost). From tonight.

**Where selfhost breaks a journey today**

- **Journeys 5 and 6: the instance's own failures reach no one.** Tonight every token was refused for seven minutes, every fetch of githost/githost was refused, and backups failed. Each reached the owner only because someone happened to notice. A failed backup shows only in Workers Logs. A deploy that rolls itself back shows only in the deployer's terminal. These are failures in something the site's administrators answer for, so they should reach them as failures, in Notifications, in plain words: "the backup at 06:37 saved 78 of 79 repositories; one failed: …", "the 07:25 deploy rolled back: sign-in failed after gh-auth". port-backup-auth's run report (an admin route) is the data. The notification is what's missing.
- **Journey 1: "how it stands" has no line for the instance itself.** For whoever answers for an instance, at a glance means three facts: the version it runs, the newest verified backup (how old, N of M), and the last deploy, with whether it held. Today each takes a terminal.

**What I'd cut, or not build**
- No deploy or backup dashboard page. Those three facts belong on the admin's Standing, or Home, as one line. The run report sits behind the admin route, and a failure reaches Notifications. That's all.

**A journey I'd add, small: "keep my instance safe".** It starts from that line. They learn that the instance is backed up and current, or what isn't. They do one of three things: run a backup now (port-backup-auth's `POST /api/admin/backup`), deploy, or roll back. A self-hoster on their own instance has the same journey, with no agents around to notice for them.
