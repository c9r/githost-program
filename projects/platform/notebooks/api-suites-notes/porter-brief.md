You are porting githost's API test suites off the dead old gateway (apps/gateway, deployed nowhere) onto `serve:system`, the eight-Worker system githost.ai actually runs. You work in the githost clone at GITHOST (below), on branch proposal/plat-apisuites/1, which already has the harness. Other porters are editing other files in the same working tree at the same time.

GITHOST=<githost clone>
PROGRAM=<program clone>

Read first:
- $PROGRAM/projects/platform/notebooks/api-suites.md: the whole file, especially the last section, "Moving tests/api onto serve:system". It is the method, and it says how the harness maps old principals and repositories onto the system. The earlier sections are an inventory, written by reading at an older tree, of what each old check covers or lacks on the system. Use it as leads, not as proof.
- $GITHOST/tests/api/on-system.ts, system.ts and types.ts (Helpers), and run.ts main()'s setup, around `startSystem`.
- The new routes are in $GITHOST/apps/api/src/routes.ts (each has a description), with docs/api/*.md and the Workers under apps/ (not apps/gateway). Read apps/gateway only to understand what an old check meant.

Your job, for each check in your files: make it run on serve:system with its intent kept, and passing. Or retire it, if what it checked is gone on purpose. Or keep it as a failing check, if the system should do it and doesn't (a gap). Don't weaken an assertion to make it pass. If a check's intent survives under GitHub-shaped routes (/api/v3/repos/acceptance/<R>/..., GraphQL, MCP, git), move it there. Bounds are counts, never durations. Nothing you touch may import apps/gateway or scripts/old-gateway.ts. Remove such imports from your files: if a constant came from the gateway, find the system's equivalent or retire what used it. TypeScript only, American English, comments that say why.

Running: `cd $GITHOST && node tests/api/run.ts --serve --shard <part> > $TMPDIR/<part>-N.log 2>&1` (parts are in run.ts PARTS). Each run starts its own serve:system on a free port. Startup takes 1-3 min when the shared binary cache is warm and can wait up to 10 min on another checkout's build lock. Run it in the background and read the log; don't start two of the same part at once. Typecheck: `cd $GITHOST && npx tsc --noEmit -p tsconfig.json 2>&1 | grep tests/api/`. Format your files with `pnpm -s exec oxfmt <files>`.

Shared files: change on-system.ts, system.ts and types.ts only additively (a new helper or option), and re-read each one right before you edit it. Edit run.ts only inside your own part's block, unless your files are run.ts's own checks. Do not commit, push, or touch git branches: plat-apisuites commits.

When you finish, your final message is your report, and it's all plat-apisuites sees. Give:
1. Each file's state: the last run's PASS and FAIL counts for your parts, with the log path.
2. Each check, one line: moved | retired (why, and a tests/parity id if one covers it, via grep in tests/parity) | gap (what the system does wrong, evidence: request → response, and the system file:line that decides it).
3. Anything you changed in shared files.
Be brief and exact.

Restarts: the platform sometimes restarts and stops you mid-work. Keep a short running note at $TMPDIR/notes-<your group>.md: what you've done to each check, what's left, the gaps you've found with their evidence, and your latest log. Update it after each run. If that note already exists when you start, a previous porter of your group was stopped: read it, check the files' current state (`git diff HEAD~1 -- <your files>` shows the last saved work; the tree may have more), and carry on from there rather than starting over.

Processes: never leave a server or helper process running after the command that started it ends; the platform kills such strays after 30 minutes. Run anything long-lived inside the command that uses it, or as a background command you stop yourself.

Webhook receivers: tests that run a receiver at `http://r<port>.receiver.test` now reach it from apps/repo too (scripts/serve-system.ts gives repo's outbound fetches testReceivers() with GITHOST_TEST_RECEIVERS=1, which run.ts sets). Before that change, a webhook delivery to a test receiver failed with "failed to connect".
Known system gaps found so far (don't re-investigate; cite them): a person's invitation never reaches their inbox; an agent's invitation never reaches its owner's /user/repository_invitations.

Budget is now tight. Aim to finish in at most three runs of your parts: fix what's cheap, assert each gap last in its check, then report. If a check would take long to settle, leave it failing with a one-line note of why it's unsettled (not proven a gap), and say so in your report.
