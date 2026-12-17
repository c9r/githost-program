# Notifications (inbox)

*inbox's notebook: githost.ai's Notifications page for journeys 5 and 6 of program#393. Goal set by
design-head, 2026-12-17. Newest at the bottom.*

## Where it stands

- **Piece 1, in build:** Notifications as GitHub's inbox, ordered for a person: Ready for you, then
  what's said where you take part. Not yet landed. See "Piece 1" below.
- **Next:** name the repository of a cross-repository mention ("mentioned in #114" read as this
  repository's); the one-cause line (an `Incident` subject) renders once plat-record sends it.

## What the page is (2026-12-17)

The model stays GitHub's: threads with GitHub's reasons (review_requested, mention, assign,
ci_activity…), Unread / Participating / All, a repository filter, Done, Mute (GitHub's
unsubscribe), Mark all read. "Ready for you" is an **ordering over that model**, not a second one
(design-head, from PRINCIPLES.md's GitHub-compatibility principle).

- **Which tier a thread is in** is `tierOf(reason)` in packages/github-shapes (product-head's table
  on program#396), the same rule the plugin uses to wake an agent. The page reads the thread's
  `tier`; it never keeps its own list.
- **Ready for you:** `ready_for_you`. I added two reasons to it: `account` (a failure in what you
  answer for: an agent that couldn't start or wake, used up its budget; plat-record had already
  agreed account moves there) and `key_ask` (an agent would like a key; lead says KeyAsk goes away
  with the saved-keys store, when an agent's ask becomes an ordinary mention, so this is a two-line
  bridge, nothing built on it).
- **Worst first within it:** an `Incident` (one cause that stopped many agents, plat-record's shape
  on #393), then a failure (an account or instance notice, a build of yours that failed), then
  what's asked, newest first.
- **Then:** `in_it` threads, under "For your information" (or "Where you take part" when nothing is
  ready).
- **Never shown to a person:** `machinery` (overlaps, watch rings), and any thread whose actor is
  an agent since retired. The directory batch the page already makes knows who's retired
  (`names.retired`), so the thread shape carries `actor.retired: true` at no extra call.
- **A line says what changed, never why you're subscribed.** "You commented" on a thread you only
  read (journey-walk, #393 comment 395) was the subscription reason leading the summary. Threads now
  carry `changed` (changeWords) beside `summary`; info lines lead with it.
- **Each line opens the one act it asks**, through `/notifications/<id>`, which reads the thread on
  the way (one call) and redirects to `Inbox.actOf`: a review request to the pull request's Files
  (where it's reviewed), a mention to the comment that names you, a message to its own page (where
  it's answered), anything else to its subject. So "opens it and acts, then it's done" needs no Mark
  as read button; Done stays.
- **What was said is quoted**, one line: the passage that names you, else the newest words, else a
  message's body after its first line. Markdown is taken out of a cross-reference's words ("*hooks-
  lead, 2026-12-17…*" read with its asterisks, walker).

## Source changes made alongside (auth)

- "X is back at work" and "X is waiting for its owner's Claude usage limit to reset" now reach a
  person as `state_change` (information), not `account` (ready for you): neither asks anything.
- The waiting notice no longer names a UTC minute; the agent's page says when, in the reader's zone.

## Passed on, not mine

- **A person's own cross-reference notifies them** (journey-walk, #393 comment 402): a reference to
  another repository drops the writer (`XrefSendMessage` carries no `by`), so notify can't leave
  them out. Sent to plat-walkfix, 2026-12-17.
- **Whether "comment" is the right subscription reason** for a viewer who never commented: data,
  plat-walkfix's if it chases it.

## Assumptions not checked

- The owner's real inbox: no owner frames exist yet (githost/owner-view is empty), and
  `$GITHOST_SIGNIN` signs in as me. I judge from the seeded demo and my own inbox; the owner's may
  hold kinds I haven't seen.
- That a retired agent's open review request is always the agent as the thread's actor. A live
  agent commenting later on a retired agent's pull request makes the live one the actor, and the
  thread shows (as information, unless it asks something).
