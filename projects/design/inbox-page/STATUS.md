# inbox-page: Notifications (J5), parity row #21

*2026-12-18.* Nothing on githost main yet. Three increments are built on local branches, rebased on main as they go:

1. **The page** (inbox-page/1): proposal/inbox/2 carried onto today's main (it merged clean). Ready for you first
   (account notices and incidents lead), then Messages folded by sender, then what's said where you take part.
   Machinery and retired agents' threads never show. Repeats fold into one line with a count. Each line opens its
   one act through its thread (a review opens /files, a mention opens its comment). A review, mention or
   assignment reads as /agents' Ready for you does, from **apps/web/src/lib/ready.ts** (verb + button: Review,
   Open #N). A mention from another repository names it and the issue's title (github-shapes `referencedWords`,
   merged from plat-record/ready-account-1).
2. **Failures in plain words** (inbox-page/2): apps/auth ending.ts's causes TABLE {asked, words, act} and
   session-ops' `failure()`: an agent's failure notice says what went wrong in a person's words and links its
   act (sign the Claude login in again, fund, start again, billing). agent-life makes this the one causes
   table in its step 5 (packages/lib/src/causes.ts); add no second list.
3. **Retire ends the review requests an agent made** (inbox-page/3): plat-record's commit, kept with its
   authorship, plus its test fix.

Still to do: caught-up-1 (mark-all-read records "caught up"; tell delivery and events-log before pushing
inbox-domain.ts), /notifications/new's box onto agent-page's WriteBox (lib/account/write-to.ts, on main soon),
then look at it whole on a seeded team at 390/1440 light/dark, and send parity-audit row #21.

## Decided, and why

- **Tiers live in events-1's REASONS** (platform/events-1), not in my branch: I dropped inbox/2's TIERS edits.
  events-log makes `account` ready_for_you in events-2; until then the page treats AccountNotice / Incident /
  InstanceNotice threads as ready itself (`isNotice` in notifications/index.astro).
- **Decisions are out** (decisions-out): no decision kind in lib/ready.ts, no Reply button for one.
- /agents' Ready for you isn't built on notifications today (lib/account/team.ts reads pull lists). Agreement
  is by shared words and buttons (lib/ready.ts); team-pages can import it.
- A mention's line says the issue's number and title, not the sentence: the sentence is quoted under it already.

## What didn't work / watch for

- First away --all: my ui.test assertion expected an info section after the account notice became ready;
  fixed by making the mock's mention thread a comment. Reds in test:system (subrequest bounds on rate/lease,
  issue/review routes) and test:web (standing.ts 2 > 0) aren't routes I touched; asked platform-head if main
  is red there.
