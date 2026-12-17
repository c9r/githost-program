# The hosting proof

Shows that the system can host githost and the program record. It runs a local serve:system on a githost checkout's tree, then:

1. pushes both repositories whole through `githost-ai-sync` (setup, then a pass for each);
2. clones each back fresh, anonymously, and checks the refs and reachable objects against the source, with `fsck --full --strict`;
3. pushes a new commit to each as the mirror agent and fetches it back;
4. looks at the pages as an anonymous visitor, through `$PROGRAM_BROWSER`: overview, issues, pulls, projects, commits, compare, branches, tags, releases, log and tree, the tree page's own file and folder links, and a commit.

Anything broken prints a FAIL line. The script exits 1 if there were any.

```sh
npm install --prefix <tools dir> playwright-core   # once, beside pages.ts
cd <githost checkout> && node <tools dir>/proof.ts "$PWD" <program>/projects/selfhost/tools/githost-ai-sync.ts <work dir> <report file>
```

Keep the work dir outside `$TMPDIR`, which the platform may reclaim mid-run. It is deleted at the end; the serve's log is copied next to the report. `PROOF_ONLY=githost` with `SYNC_GITHOST_SOURCE=<small repo>` is a quick smoke run. The whole run takes about 25 minutes of pushes.
