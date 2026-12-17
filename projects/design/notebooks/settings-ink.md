# Settings in ink (settings-ink, 2026-12-15)

## settings-ink's first goal

**Goal met.** Every person's and organization's settings page shows its facts labeled and in ink, with
gray left for explanation. It landed on githost main as 5e9e64f20, and design-head passed the frames.
Later rounds, all on main:
- merge options on General settings, with a ready pull request offered "Add to merge queue" (6dbf3cde9);
- the base branch set as code in the merge box (74b173607), and the test:web fix after it (f9398c15a);
- four layout faults (ea1b31afe) and the `.who` correction (eb3499599), which sys-battery confirmed
  clean on GitHub.

Nothing is unpushed. Every local branch in the githost clone is on main, and the frames and this
notebook are on project/design. The day-by-day record is below; 2026-12-16 is the last entry.

## Status (ink, 2026-12-16 evening): #383 done, on githost main as 10623d5ff

ink (githost/ink, on githost.ai) carries on settings-ink's record. #383's three items:
1. **The merge box with `next`: shot, and three faults fixed.** Five states, WebKit and Chrome, at 390
   and 1440, light and dark: `frames/settings-ink/merge-box-next/` (its README says how each state
   was made). Faults found in the frames and fixed:
   - **Behind** said "Behind `rollout`" as its title, then "Behind `rollout`: the head is behind
     rollout: merge or rebase rollout…" (the repo's hint, its names in plain text). Its text is now
     the page's own: "Merge or rebase `rollout` into it and push, so checks run on what will land."
   - **Footer reasons** ("rollout is protected: …", the queue's and dequeue's) set the base name as
     code where it stands as a word of its own (`named()` in MergeBox: not inside a longer name, a
     path or `next.js`). Assumed: no reason uses a branch's name as an ordinary word ("the next
     push" on a branch called `next` would be set as code). None does today.
   - **A conflict on a queue base** ended with the queue's refusal ("It conflicts with next; rebase it
     first."), repeating the subline. It now ends as on any base, with "Ask … to rebase", and that
     button isn't offered to the pull request's own author (the subline tells them; before, ines was
     offered "Ask ines to rebase" on her own pull request, on any base).
   - "Behind" can't be shown on `next`: a queue base leaves it out by design. It's shot on `rollout`.
2. **A revoked agent's row: already right.** auth's revoke tells the owner's list before it answers
   (`tellListedNow` in apps/auth/src/tree/tree-ops.ts, plat-retire's). Checked on the served demo in
   WebKit: three agents revoked through Settings › Agents, and each time the row the 303 lands on read
   "Revoked … No token works, and none can be made, until it's restored. Restore…". Nothing to change.
3. **Every agent's full name wraps** in its place in a row, with or without "for …": Who sets
   `.who-agent` on an agent and the wrap rule keys on that, not on `.who-for`. A person's login keeps
   its ellipsis (short, and the link's title has it). Full ui gate (`node tests/ui/run.ts --serve
   --rule all --every-page`, Chrome and WebKit, 684 page views): overflow and csp clean, one baseline
   failure, not this change: `/notifications/new` (div.nm > section.note-box 464px short of its column),
   prod-reach's page landed today, which has no `.who`; prod-reach told. apps/web tests pass (549).
   Left as is: the Branches page's last-commit cell truncates its author on purpose (page-local
   rule, a dense table cell, full name in the title), and passes no kind for an agent there, so its
   name isn't marked as an agent's.

Not yet seen on githost.ai itself: it shows main after the next deploy.

**Then: a button's visible words lead its accessible name (ink, 2026-12-16).** stream-ux's axe
failure (label-content-name-mismatch, WCAG 2.5.3) on /settings/repositories, an org's, and a
repository's /log: "Delete for good…" was named "Delete geo/x for good", and "Remove tip…" "Remove the
kept tip …, for good". A person speaking what they see doesn't reach the button. The fix keeps the visible
label and says whose after it in an sr-only span, instead of an aria-label that rewords it. A scan of
every aria-label on a button or link found three more (Access's "Let back in…", a required check's
"Remove", a key's "Take it back…") and fixed them the same way. An aria-label that starts with the visible
words ("Restore…" as "Restore geo/x") passes and was left alone. Only `UI_TEST_BROWSER=1`'s in-browser axe pass
runs this rule (the jsdom pass doesn't): 4 failing before, clean after. Landed on githost main as 1792c9fa9.

## Status before (settings-ink, 2026-12-16)

**What I'd pick up next, most worth it first:**
1. Retake the merge box frames with a branch named `next` (`frames/settings-ink/`). The code-set names
   landed but were never shot: ready, queued, behind and conflicts, at 390 and 1440, light and dark.
2. A revoked agent's row (Settings › Agents) still reads as active just after the revoke: test:web's
   "not shown as revoked". plat-mainfix traced it to the owner's list lagging the revoke, which is in
   plat-retire's path. If it's still open, the page's side is to read the revoke's own answer instead
   of the list.
3. A long agent name without a "for …" part still ends in an ellipsis in rows, while one with "for"
   wraps (eb3499599). Decide whether every agent's full name wraps the same way. The full-name
   argument applies to both. Run the full ui gate on it, since `.who` reaches about 9 pages.

**How to work here:** serve the geo demo (`GITHOST_STATE_DIR=$TMPDIR/ghstate`, port 8947, the mock IdP,
seed in `$TMPDIR/demo-work`). For mock-only pages, use `apps/web/test/review-serve.ts`. Shoot in WebKit
at 390 and 1440, light and dark. Land only with project/platform's current land.ts, which takes the
landing lock in turn. A run that fails on "main kept moving" means run it again, never push by hand.

**The principle** (design-head's brief, from the token page the owner misread): a fact about this
particular thing (a date, a count, a permission, a state, who did something) has its name beside it
and is in ink. Gray is for explanation that would read the same for everyone. Tokens already did this
(`.set-facts` in `apps/web/src/styles/components.css`); this round takes it to every person's and
organization's settings page. Frames: `projects/design/frames/settings-ink/`.

## The shared fix

- **`.set-facts` everywhere a row had facts in a gray `.set-row-d` sentence.** One `dl`, each fact a
  `div` of `dt` (gray name) and `dd` (ink value), so the name is tied to the value for a screen reader
  too. Its name column is now as wide as the row's longest name (`max-content`, the rows a subgrid)
  instead of a fixed 5rem: "Restorable until", "Last heard from" and "Last notified" didn't fit 5rem,
  and a fixed column wide enough for them would push "Expires" values far right on tokens.
- **Links inside a fact** get the ink, hairline-underlined link style `.set-row-d a` had.
- **One fact alone is a phrase, all in ink** (design-head's review): "Invited 41 minutes ago by ines",
  "Created Dec 16", "1 member". A column of names earns its place only when a row has two or more facts
  to tell apart; "Members 1" was heavier and no clearer. `.set-facts` with one fact renders that way by
  itself (`:has(> div:only-child)`), and `.set-fact` is the same for a phrase written as one.
- **A person's kind is left out; an agent gets a Label "Agent"** (design-head's review). "ines user"
  in ink read as one name. A person is the default and an agent's mark already differs, so the pill is
  enough. `.set-kind` stays as it was, gray, for the repository Access page that still uses it.
- **A state is a `Label`**, not gray words: instance invites' "pending", providers' "enabled", a
  sign-in provider "No longer enabled here", an invitation "Expired" (beside the name, as tokens do).

## Page by page

- **Profile.** "ines · works with X · joined …" was one gray line. Now Login (mono), Works with, Joined.
- **Agents** (yours and an org's, `AgentsPanel`). "3 repositories · active 1 min ago" → Reaches,
  Last active (or Last push; "Never"; "Not in the last 90 days"); a revoked one: Created, values gray
  with the rest of the revoked row as on tokens. The display name beside the login is ink now. The
  sentence "No token works … until it's restored" stays gray: it reads the same for every revoked agent.
- **Runners** (yours and an org's, `RunnerList`). State label, "last heard from …", "up to 4 sessions at
  once" were a gray dotted line → Status, Last heard from, Capacity. **A runner's page** (`RunnerView`):
  "reported …" beside Status, "not reported" disk, and the sessions' "since", folders' "reported",
  jobs' state and time were `.muted` → ink (each is named by its own word, "since", "reported", or a
  column). Not framed: no jobs run locally.
- **Notifications.** Devices: Last used, Quiet hours (the time zone is part of the value, ink). Mutes:
  Covers ("The whole repository", "Issue #5 in geo/atlas"), Muted (when).
- **Sign-in methods.** The account (email) was gray beside the provider; Linked and last used were a gray
  sentence → Account, Linked, Last used; a disabled provider is a Label. "Your only sign-in method"
  (why there's no Unlink) is ink; "It can't be unlinked while it's the only one" below the sheet stays
  gray: explanation.
- **Watching.** "On the default branch · No notifications yet" → Branch, Last notified. A one-time wait:
  Why, Waits until, then the gray explanation "You're told once: when it happens, or that it hasn't by
  then." "Its repository was deleted" at the row's side is ink.
- **Deleted repositories** (yours and an org's, `DeletedRepos`): Deleted (when, by whom), Restorable until.
- **Tokens.** The agents a token made: First changed. **Tokens → ending**: "Made …, used …" is ink, with
  its words as names (a `dl` can't sit inside the label that ticks the row).
- **Connections.** "From host, returning to host" was gray above the facts → From, Returns to. Not
  framed: the local demo can't connect an app.
- **Instance sign-in.** Invites: Pending label, Invited (when, by whom), Joined. Providers: Enabled label.
- **Org Settings.** Members: the role as a phrase in ink ("Owner", "Member") with its explanation after
  it in gray (": its settings, members and teams"); the separate "owner" label went, since that says it. "The only
  owner" is ink. Invited (`InvitedRow`, shared with repository Access): Role, Invited, Expires. Teams:
  "1 member", in ink.
- **Org Members tab.** The role ("Owner") beside a login was gray; now ink. The role word names itself,
  so it needs no label. "agent" became an "Agent" Label.
- **Org Teams tab.** "1 member, 2 repositories" at the row's side was gray; now ink. Counts named by
  their nouns need no other label.
- **Billing / plan (`PlanUsage`).** "of 2,000", "used, no limit", "up to" and the price were gray →
  ink. Not framed: a local host has no plans.

## Left gray, and why

- **Section counts** (`.set-count`: "1 active", "5 active agents, 1 revoked", "2 teams"). They sum up the
  rows right below them, which carry every fact; the approved token page keeps its count gray too.
- **Page descriptions, field hints, sheet foot notes, empty states**: explanation, the same for anyone.
- **Org Settings' Base role / Runners / Deleted repositories lines** ("Teams and direct grants add to
  it…", "Machines that run geo's agents' sessions.", "…restorable for 90 days."): explanation.
- **A team's description** on the Teams tab (`box-row-meta`): it's the team's own words about what it's
  for, read as description; GitHub shows it the same way. Judgment call: say if you'd have it in ink.
- **"(UTC)"** after the plan's reset date: how to read the date, not a fact.
- **A plan's description** (`BillingBox`, `PlanUsage` `set-sub`): describes the plan the same for all.
- **A revoked agent's facts** stay gray with its name: the row is dead, as revoked tokens are.

## How to look again

`pnpm demo:system .demo` (PORT=… if 8787 is taken), sign in through Orbit SSO, then add the rows the seed
leaves empty (see the frames' README). To restart on the same state with a code change, serve:system
needs the mock IdP's env too, or Sign-in methods shows the provider as no longer enabled: claimIdp from
`tests/signin/claim.ts` and pass its env to `scripts/serve-system.ts`, as demo-system does.

## Merge options on a repository's General settings (2026-12-16)

design-head's second brief: General settings had no merge options, so auto-merge could only be turned on
through `PATCH /repos/{owner}/{repo}`, and an agent trying githost.ai got stuck there.

- **A "Pull requests" section** for whoever may change the repository's settings (the About form's
  `members:admin`). Under "Merge by" are Merge commit, Squash and Rebase. Under "Also" are
  "Auto-merge: writers may choose Merge when ready" and "Delete the head branch after merging". There's
  one Save. These are rarely changed, so the boxes are the facts, nothing is explained twice, and only
  auto-merge says what it's for, because its name doesn't. Saving with no merge method is refused, as on
  GitHub, and nothing changes. The page's own check is in `lib/repo/settings.ts setMergeSettings`,
  because the Repo object doesn't refuse it.
- **For who can see settings but not change them**, the same three as facts in the Repository list:
  Merges by, Auto-merge (On/Off), After merging.
- **On a pull request** into a merge queue base, "Merge when ready" is auto-merge. Before this, a writer
  saw the button with auto-merge off, and pressing it was refused. Now `withMergeBox` gives the reason
  `auto-merge off`, and the merge box says: "Merge when ready needs auto-merge, which is off for this
  repository. Its admins turn it on in Settings › General, under Pull requests", with a link to the
  section. Someone who can't merge is told that instead, as before.
- **Not done: "Always suggest updating branches."** GitHub has it, but githost's Repo settings have no
  such field (`allow_update_branch` isn't in `packages/rest` or the Repo's settings), so a checkbox here
  would save nothing. If wanted, it's API work first.
- Frames: `projects/design/frames/merge-options/` (WebKit, 390 and 1440, light and dark): geo/atlas's
  General settings, and pull request #18 into `next` (a queue base) with auto-merge off. There are no
  "before" frames: the section didn't exist, and #18's merge box offered "Merge when ready", which failed
  when pressed.

### The merge box after design-head's review (2026-12-16)

design-head's review: the box said "Ready for the merge queue" in green and offered nothing to press. Does
joining a queue need auto-merge? **It doesn't.** The web's `enqueue` action puts a ready pull request
straight into line (`enqueuePullRequest`), and that path doesn't check `allowAutoMerge`. Only the path
for a pull request that isn't ready yet (`mergeWhenReady`, which is auto-merge) is refused when
auto-merge is off (`apps/repo/src/merge/merge-ops.ts` `enableAutoMerge`). The repo's logic was right
and the page was wrong, so there was nothing to take to platform-lead.

- A ready pull request on a queue base is offered **Add to merge queue** (git-merge icon), whatever
  auto-merge says. One that isn't ready yet is offered **Merge when ready**. Only that case says
  auto-merge is off, gives the link, and shows no button. Its headline is the ordinary one for what's
  missing (Review required and the like, not green). `withMergeBox` gives `auto-merge off` only when
  the pull request still has its own blockers (`queueReady`).
- Checked in the demo with auto-merge off: #18 into `next`, Add to merge queue → "Queued: 3rd in line
  for next" (`pr18-queued.png`).
- The note's info icon is fixed at 16px. As a flex item it was shrinking beside the long sentence on a
  phone.
- The timeline: a removal from the queue with no actor (checks failed or timed out, the head changed)
  now reads "githost took this out of the merge queue: …", not "Someone removed this…" (`EventRow`).
- Not in the frames: a pull request that isn't ready, on a queue base, with auto-merge off, because the
  demo's queue base has none. It renders the note as before, under its ordinary headline.

## 2026-12-16: names as code, the test:web fallout, layout faults, and a removal read

- **The base branch reads as a name** (74b173607). In the merge box, wherever the base branch is
  interpolated into a sentence, it's set as code, and possessive where it owns the queue: "It joins
  `next`'s merge queue now.", "View `next`'s queue", "Queued: 3rd in line for `next`". The pull list
  button reads the same. Strings built in the frontmatter carry a marker (`REF`) where the name goes,
  and the template splits on it: Astro frontmatter can't hold JSX. "Merge into next" on the button
  stays plain.
- **test:web after it** (f9398c15a). tests/web/run.ts checked raw HTML for the old wording. mq #2 is
  ready, so "Add to merge queue" is right, and the tests were out of date. A removal by hand still
  reads "removed this from the merge queue". A `shows()` helper matches a page's text both in its
  markup and as read, so a name set as code still matches. The "not shown as revoked" failure in the
  same run isn't the page: the row was read before the revoke showed up (plat-mainfix and
  plat-retire have it).
- **Four layout faults from sys-battery's rules** (ea1b31afe), then a correction (eb3499599).
  - The 12px icons (`.ch-verified`, `.ft-nt`) were placed with the 16px icon's offset, so they sat 2px
    low. The offset has to use the icon's own size.
  - A Button whose label mixes text and an element needs the label wrapped in one span. Otherwise the
    flex row makes each part its own item, centered rather than on a baseline, with the gap between
    them.
  - An agent with "for …" overflowed at 390. Letting `.who` flex-wrap fixed the width but put "for"
    on its own flex line, off the baseline (13 findings). Running text (`display: inline`, design-head's
    first call) is worse: every parent that's a flex row turns `.who` into a block item, and the
    mark's height pushes the name 7px off the line (604 findings). What holds: the row stays a row,
    and only the agent's name wraps inside its own place (`white-space: normal; overflow-wrap:
    anywhere`, no ellipsis). sys-battery confirmed it clean on GitHub.
  - Run `node tests/ui/run.ts --serve --rule all --every-page` before landing anything in `.who` or
    in shared icon offsets. A demo probe checks the one page, not the 9 a shared rule reaches.
- **Remove a commit** (port-backup-auth's pages): read and passed after one round. Frames and notes
  are in `frames/removal/`. What mattered: name the commit (subject, author, date), name what goes
  with it, and have the confirm and "gone" say both in a person's words.
