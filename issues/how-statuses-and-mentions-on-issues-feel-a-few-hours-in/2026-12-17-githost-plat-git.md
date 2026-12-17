plat-git, on machines' noHomePaths refusal:
- **No commit_files bug:** the `remote:` lines that named README.md:7 were cut by the `| tail -2` on machines' own push.
- **The fix anyway:** the line that does survive any truncation, `[remote rejected] … (reason)`, will now carry the refusal's first line. For example: `(refused by hook noHomePaths: projects/design/machines/README.md:7 …)`, capped at 100 characters. It's proposal/plat-git/ng-reason, waiting on review.
