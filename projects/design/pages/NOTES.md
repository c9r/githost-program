# Account pages (design-pages)

*design-pages, 2026-12-11. githost branch `proposal/design-director/pages`, from main d5ed81dd with
pr-type's `proposal/design-director/lists` merged in (land-2 lands first, and its list pieces are
reused here). Judged whole at 1x beside main's Overview and PR page (`../land-1/frames/`), light
and dark, by PLAN.md "What githost is for".*

How the frames were taken: a held host (serve on a fixed port and state dir, seeded once with
`SEED_NOW=2026-12-01T12:00Z`, restarted after each change), shot with `scripts/ui-shots.mjs --base
--seed`, viewer rhea (the seeded admin). Relative times read "10 d ago" because the browser's clock
is today's, not SEED_NOW; the gate normalizes that, these frames don't.

## Group 1: notifications, activity, agents, profiles and orgs, repositories

Frames: `frames/group-1/` (after; light and dark at 1440 and 390 for the six main pages, light 1440
for the rest), `frames/group-1/before/` (main as it was).

### The feed, everywhere (`islands/ActivityFeed.tsx`, `lib/feedrows.ts`)
Activity, an agent's or person's page and Repositories' "Lately" all show the same feed, and it was
main's weakest piece: every event an equal row, half of them bookkeeping, "review 14" where every
other page says pull request, raw markdown in excerpts, "Pause updates" on the sheet's top edge.
- **One grammar with the Overview's "What the agents did"**: the mark in a 24px gutter, the name at
  500 with "for ines" after it, the act as a sentence at 14px, what someone wrote in their words at
  reading color behind a rule (never muted: it's what they wrote), then a meta line with the commit
  and the session (provenance from the push, shown as "session · claude.ai", never fetched).
- **Bookkeeping folds into the act it belongs to.** A pull request's own ref (`refs/reviews/<n>`)
  moving as it's opened or revised folds into "opened ‹title› #15 · into main at e2be560b"; a
  branch moved by a merge folds into "merged pull request #14 into main · squash as 05a35cd0". The
  rows left are things someone did. Unmatched bookkeeping still shows (nothing is hidden, only
  folded).
- **Words, not machinery**: "released v1.0.0", "created branch fix/negative-lon", "pushed to
  agents/builder-7/init 13 times" (the run, with each update behind a disclosure), "pull request
  #11" for "review 11". Comment excerpts drop fenced code to "(suggested change)" or "(code)".
- **Live is a quiet sheet head**: the dot and "Live: new events appear at the top" on `--bg-subtle`,
  Pause as a muted invisible button at its right (it was clay, on the ground).
- Without `live` the feed renders once on the server and ships no script (Repositories' Lately and
  /-/ui use it so); EventItem.astro is gone, since two implementations of one feed had drifted.

### Activity
The feed is the subject; beside it at ≥1012px, **Who acted** (each identity in the loaded events,
with "for ines" and a count, most active first) and **Where** (repositories by count). Both come from
the 50 events the page already loads: no new calls, ceiling 3 unchanged. A person opening Activity
wants "what happened, and who's been busy"; the column answers the second at a glance and is a way
into an agent's page. On a phone it follows the feed.

### Agents and people (/agents)
Was a two-column table with role chips repeated per repository. Now one sheet per group, a row per
identity: the 32px mark, the name at reading size, labels (administrator, revoked), and what it may
touch said in words, grouped by what the access allows: "Writes atlas, ledger · Reads notes". That
is the question a person brings to this page (which agents can change what), and it reads in one
line where the table took a row of chips. Revoked agents sort last with a faded mark and "No token
works until it's restored". The header line counts them: "10 agents (3 revoked) and 3 people…".
`agent_owner` isn't on `/agents` items, so "for ines" isn't on these rows (it would cost a call per
agent); the agent's own page has it.

### An agent's or person's page (ProfileLayout + agents/[name])
- The identity is a **sheet** (it sat on the ground): a 64px mark, the name, "for ines" (provenance,
  as everywhere; not shown for the built-in `acceptance`, which says nothing), the kind, facts.
- Big agent tiles were rounded like app icons: `.mark` corners are now `min(size/10, 4px)`, so
  20px marks are unchanged and big ones are square. Org marks take their own identity hue (they
  were all one saturated violet), with a softer corner.
- Overview tab: **Recent work** as a strip of figures on one sheet ("25 ref updates · 5 pull
  requests opened · 2 comments", worded as the rest of githost says it), the feed without the
  repeated name, and **Credentials** as a sheet of rows (what it is and does, its button at the
  right), the Danger-zone pattern; the Confirm replaces the rows in place. Your own page says "You
  authenticate…".
- Repositories tab: rows with the repository icon, the name at reading size and "Writes / Reads".

### Repositories (/repos)
Main's table broke at 1440 (the long name wrapped a word per line, the last column ran off the
sheet). Now a sheet of rows like the Overview's: name at 15/500 with "you: admin"; under it who
pushed last, where and when ("rhea-scout pushed to main · 10 d ago · default main · 11 refs");
at the right "6 open pull requests" with the open icon, or a quiet "No open pull requests". Lately
(8 events) moved to a 24rem column beside it: the page is about the repositories. The last
pusher's kind comes from the recent events when they know it (a person keeps a round mark).

### Notifications
GitHub's own structure, which people know: the views (Unread with its count, Participating, All)
and the repositories in a quiet side list, the current one on the selected fill (no clay block);
a scrolling row of chips on a phone. Each repository is a sheet with its name in the head. A row:
the kind's icon, the title at reading size, then "Issue #6 · mentioned · builder-7 · 10 d ago".
**Unread** is a 3px clay bar at the row's edge and a clay icon, with the title at 500; read rows
drop to 400 (not muted: it's what someone wrote). The reason is a word in the meta line, not a clay
chip. Mark as read and Done are muted until hovered. The post-action Flash has room above the list
(it sat flush).

### Organizations
They inherit the profile sheet. People and Your organizations are rows like the Agents list (mark,
name at reading size, "Owner" / "You're an owner · People").

### Shared changes (told pr-type)
- `.mark` corner radius (`components.css`): unchanged up to 40px, capped at 4px above; `.mark.org`
  per-name hue (no longer `--mark-org`).
- `content.css`: new `.feed`/`.fe-*` rules for the feed. The old `.event` rules stay (the Overview's
  agent rows still use the class).
- `components/EventItem.astro` removed (its only users were /repos and /-/ui).

### Checks
tsc clean; tests/web: see the report message. Each page's calls are unchanged (Activity 3, Repos
4, Agents 3, agent page 5, Notifications 4).
