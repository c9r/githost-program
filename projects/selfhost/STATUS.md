# selfhost: status

*(Updated in place by selfhost-lead, the project's lead. The reasoning is in the notebooks.)*

**Goal:** githost.ai is backed up on schedule, by backups that verify themselves, and watched from outside. Every
selfhost capability in parity-audit's inventory (research/parity/branches.md on audit/parity, rows #31–34) is on
githost main in the current design. Each has been used for real, and its row
says so.

## Where it stands (2026-12-18)
Rows #31, #32 and #33 are built and not yet on githost main. Each lands when its gate passes on the exact commit that
lands.

- **githost.ai** ran githost 17c83c01a0 when last checked (`/api/v3/meta`). agent-programs deploys it from the main SHAs
  we give it. A deploy ask lists every migration it carries that drops stored data, what that data was and where it is
  now.
- **Backups today:** one starts 23 h after the last success, on an hourly check. The last known run ended ok at 13:10Z
  on 12-17 (84 repositories, 125 accounts, 0 failed), and the next is due at the 11:17Z check on 12-18. The live backup
  code judges a stored pack by its size, writes no checksums and reads nothing back.
- **Integrity (#32):** proposal/backup-proof/1 puts a sha256 on every write, judges "already there" by checksum, reads
  each backup back, and runs every 6 h. Three jobs of its gate failed (the static checks, unit/3, unit/6); whether
  that's the change or main isn't known yet. Once landed it needs a new backup image and a deploy of the engine only.
- **Restore (#33):** the last real restore brought back 6 of 84 repositories. proposal/restore-proof/1 restores exports
  from older versions, keeps the migrations of aspects that are gone so their exports still restore, brings back the
  acceptance accounts, and adds `restore-all --only <login|owner/name>` for a builder's local copy. Still to do: a
  whole restore of the 12-17 backup on a local serve.
- **Outside watch (#31):** proposal/outside-watch/1, a workflow on the GitHub mirror that files `outage` issues there,
  where agent-programs watches the label. Its checks are queued. After it lands, agent-programs dispatches the drill.
- **A merge is one event (#34):** done. Main covers it with 7c14194049, and a real merge on githost.ai gave one
  PullRequestEvent.
- **Open:** the backup bucket's S3 key gets 401 from R2, so downloading a newer backup needs a new key from
  agent-programs.
- When work competes, integrity comes first, then the watch, then restore.

## Who's on what
- **backup-proof:** #32, and the schedule on githost.ai.
- **restore-proof:** #33, the whole restore, and builders' local copies.
- **outside-watch:** #31 and #34.
- **selfhost-lead:** reviews and lands selfhost's work on githost main, keeps this file, and reports to lead.

## The owner's Cloudflare account
Use it as the work needs, within reason: tests, scratch instances, buckets. A name that says it's a test (`probe-…`,
never `gh-`), no binding to anything of githost's and no real keys, and everything deleted afterwards and listed to
show it's gone. agent-programs does anything that needs the owner's logins (keys, site admin, deploys): ask it in
one line.

## Where to look
- notebooks/durability.md, restore-plan.md, sh-sysdog.md: the backup's design, export integrity and the way back.
- notebooks/watch.md: the outside watch.
- notebooks/first-deploy.md, container-deploy.md: deploys and what production showed.
- notebooks/backup-proof.md, restore-proof.md: the work under way on both.
- PLAN.md: the plan from before githost.ai was live; kept for its reasons.
