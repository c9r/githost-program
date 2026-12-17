# Where the work stands: reading it right for an owner coming back (ink, 2026-12-17)

Goal: githost/program#344's follow-ups, on top of back-page/25, from design-head's signed review
(#344, 07:06) and walker's walk at a0f50309. Branch: githost `proposal/ink/3`.

## Status (ink, 2026-12-17)

- /25 is on main. back-word/19 (removing `assuming`) is not yet: back-word does the web deletions in
  Standing too (agreed: one landing, or main doesn't build), and I rebase onto it when it lands.
- The follow-ups are committed on `proposal/ink/3`. Unit tests pass (run, standing, standing-since)
  and apps/web typechecks. Next: frames from a 30-agent seed, design-head's look, product-head's
  approval, then land.ts.

## design-head's sign-off (2026-12-17, ~10:00)

Frames signed, with two changes, both now on proposal/ink/3:
1. **A deliberate stop offers no Restart.** Restart is only for a failed turn or a session that
   couldn't start: auth's ending table's `next === "restart"` (plat-actors' plain-why-2), which the
   page now uses in place of my word list. design-head wants "stopped by lead"; the status's session
   moment carries no actor (run.ts passes `by: null`), so I asked plat-actors for that field.
2. **A failed session still down after catch-up** shows on its agent's own row wherever it appears:
   "last word, 37 min ago · its last turn failed · Restart it" (Said's `restart`). Since stays news
   only. Being down is a state, not news.

Then: rebase onto /19, reshoot, product-head's approval, land.ts, delete githost's `frames/ink-standing`.

## What changed, and why

- **Each fact once** (design-head's 1). The lede says where the work stands against the order: the
  first card, who's on it, and where the others are. It no longer says how sessions ended.
  `countWords` drops the "tiler's last turn failed…" clauses, and `countOf` leaves agents whose
  words no longer stand out of `total`, so the counts still add up.
- **How a session ended is told once, in Since** (`components/standing/Ended.astro`), one to a line,
  with the runner's reason where a turn failed, and **Restart it** for the viewer's own agent (to
  Not running, `/agents/stopped`; nothing for one retired or revoked). Before the first "I'm caught
  up", Since lists every session that's over: otherwise, with the lede no longer saying it, an ended
  session would be told nowhere.
- **Old words as old** (design-head's 3). Said treats words from a session that's over, or from before
  the agent was started again without a word, as its last word: "last word, 39 min ago" in gray (run.ts
  `lastWord`, beside standing.ts `isOld` for time). A resumed agent reads "at work again since …, and
  hasn't said on what · last word, 39 min ago", so the line and the words agree. Said no longer says
  how a session ended; Since does.
- **"asleep for another hour"** (run.ts `sleepsFor`): a duration, which needs no time zone the server
  doesn't know. Said and What you said both use it.
- **What you said**: an agent that hasn't heard says only "Its session is over: restart it." The
  details are Since's.
- **One marker per person** (design-head, program#392): Standing reads and moves the marker Home
  uses, FEED_MARK, through `feedSeen`/`markFeedSeen`. feeds renames its value to `caught-up` in
  feeds/home. `standing:<repoId>` is gone. Assumed: one "I'm caught up" catching up every page is what
  design-head meant; Since then reads "since you were last caught up" anywhere.
- **walker's walk:**
  - "Ready for review" replaces "Open questions and reviews" (lead had named those words removed).
  - On the owner's own page an owner's agent is its short name, with no "for githost" on each row.
  - Spend says its total once when nothing is on the board ("None of it on the board's open cards."),
    under "Off the board" with no second figure. The figures weren't wrong, only said twice. Why $0.80
    with 36 agents: spend is kept per issue only where a goal names one. Not fixed here.
  - A repository with no open cards on a board says "There's no order here" in place of the missing
    section, which read like a page that failed to load.

## Frames

`scripts/seed-program.ts` (on the branch): geo/works with 14 open cards (6 in order) and 30 of ines's
agents, named and worded like this program's. It says the old words first, waits SEED_GAP_MIN (35)
real minutes, since the system has no dev clock, then says the fresh words and makes the stop
(plat-retire), the failed turn (eng-flight, with ines's unheard mention), the resume without a word
(pricer) and the sleep (docs-writer, for another hour). Two agents speak on their own tokens.

Lesson: my session sleeps when its turn ends, and that kills background processes. A 35-minute seed
has to run inside a turn.

## 2026-12-17, ink: GitHub's names (PRINCIPLES.md, compatible with GitHub)

Standing's words said "board" and "cards"; GitHub's Projects order issues (items), with Board only a layout. The page now says issues and the Project's order: "First in the order is …", "N of M open issues have a place in the order", "Change the order in the Project", and in spend, "Other issues". Kept: "Ready for review" (GitHub's term) and the one "caught-up" marker shared with Home. Elsewhere in web, the board's own vocabulary ("On the board", "Now first on the board") and repository project folders are another project's; I told design-head and left them alone.
