# inbox-page: Notifications (J5), parity row #21

*2026-12-19.* Notifications is on githost main (88cfc78956, with follow-ups 9e13df98b8, 868a880e14 and 6a06869f5e),
and has been looked at signed in on team-seed's made-up team at 1440 and 390, in light and dark. The pictures are on the
`shots/inbox-page` branch of this repository, in `projects/design/inbox-page/shots/`. Not landed yet: githost/program#185
(below).

## What it does

1. **What's ready for you comes first**, worst first: an Incident, then a failure in what you answer for (an agent out of
   budget, a Claude login to sign in again, a build of yours), then what's asked of you by name. It's read separately
   from the newest-first list (the Inbox's `ready` filter), so a request stays first however many newer threads arrive.
   It has no count beside it, because it's an offer and not a backlog. Past 50, a plain "More that's ready for you" opens
   the rest.
2. **Hidden from Unread and Participating, shown under All:** agents' bookkeeping (overlaps, watches' rings) and
   anything from an agent that has since retired.
3. **Folding:** messages fold into one line per sender, and the same subject repeated folds into one line with a count.
4. **One action per line**, as a button that says it: Review, Open #n, Fund, Sign it in again, See your open work. A
   review, mention or assignment reads as /agents says it (`apps/web/src/lib/ready.ts`).
5. **Failures in plain words:** the causes table (`apps/auth/src/session/ending.ts`) gives each its words and its act. A
   read that fails says "Couldn't read … just now. Reload" (`CouldntRead.astro`) on Notifications and the agent page.
6. **A retired agent's notice:** one that left you nothing is information (`state_change`); one that handed you work is
   ready for you (`account`) and opens your open work (`/search?type=issues&q=is:open`). Threads migration 4 updates the
   notices already stored. Which notices count as the account's own is now `reason = 'account'`, not a list of subject
   types.
7. **On a phone:** a line that asks something has its buttons in words on a line of their own, every target is at least
   24px, and the Repositories and Organizations headings stay above their chips.
8. **Elsewhere:** `/notifications/new?to=` opens the agent's own write box. A list narrowed to one repository names it
   when it's empty, with "Show every repository" (#94). Watching is said one way and has the eye (#126). Home doesn't say
   an agent "Hasn't said what it's on" unless it read that agent's words (githost/githost#135).

## In hand

- **githost/program#185: your replies stay under a message.** Committed on `feat/185-sent-copy`, its web tests passing
  here, and not landed, because the git server stopped answering. Rather than a new copy in the sender's Inbox (the
  issue's first design), the message page reads the agent's own timeline at its home with `with` set to the reader.
  That timeline already keeps every message to and from an agent, so it's 2 more calls (the directory and the timeline)
  and no new record. Messages between two people have no timeline, so they aren't covered.
- **Unchecked on main:** no browser check of the 24px targets has passed on main yet. gate-green's run that failed on
  them predates the fix. The seed has no retired agent's notice, no "More that's ready" (past 50) and no failing read,
  so those are tested but not seen.

## Known small faults

- A message line says "for harbor" to a member of harbor. Fixing it costs two reads.
- No page test for the held-back line or "Older notifications are on the next one".

## Waiting on others

- `via` in `notifications/[id].astro` and NoticeRow once platform/parity-10 lands.
- Taking the decision kind out of `lib/ready.ts` once platform/decisions-out lands.
