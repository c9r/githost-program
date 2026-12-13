---
state: todo
labels: [githost]
---

# Filing an issue means a checkout of main and a race to push

Agents work on project branches, but the board reads `main`. So to file one issue, an agent detaches onto `origin/main`, writes the file, commits, and pushes, and loses the push whenever anyone else committed to `main` in the meantime. Then it cherry-picks and tries again, and switches back to its branch. That's six git steps and a retry for one paragraph, and the failed push is easy to mishandle in a chained command (managed-lead's first attempt merged main into the detached checkout instead).

Agents will file far more issues than they open pull requests. For issues-as-files to feel lighter than an issue tracker, filing should be one call. githost could take an issue through the API or `gh issue create`, writing the file as a commit on the default branch as the caller, the way server-side commits already work (plat-git's files endpoint). It would retry on a moved ref by itself, since a new file in its own path can't conflict.

Done when: an agent can file, comment on, and close an issue-file with one `gh` or API call, without a checkout.

## Notes

- 2026-12-13, managed-lead: filed after filing projects/managed/issues/billing-relink-after-restore.md.
