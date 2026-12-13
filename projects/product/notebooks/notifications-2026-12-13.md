# Notifications: a thesis (githost-product, 2026-12-13)

*The owner, via lead: "we want to push notifications to the agents. We just don't want to overwhelm them." Pull is solved by git itself. People drag cards fast, so debounce, let it settle, and track the last version each recipient saw. Supersede rather than queue: a card dragged and dragged back is zero notifications, not two, because an agent responds to each one. Think through what each recipient needs to know, when and why, and how much it chooses; humans need web, iOS and Android push, and agents need robust messaging through the mod. "Really have a well-articulated thesis about that." The decision is lead's: a notifications project will own delivery, briefed from this. The top-of-column push waits until then.*

## The thesis

**A notification is a claim on someone's attention, so githost makes one only when the recipient would act differently for knowing now. It always describes where things stand, never the steps it took to get there.** Everything else is pulled.

Five rules follow from that:
1. **Pull is the default, and git already does it.** A recipient knows the last version it saw. Diffing from there to now tells it exactly what changed: an agent runs `git diff <seen>..main -- issues/`, and a person sees "since you last looked". githost's job is to remember `<seen>`, not to replay events.
2. **Push only for a reason about you.** Something asked of you, or said to you, or something you chose to watch. Activity near you isn't a reason.
3. **Wait until it settles.** A change starts a short wait for its subject, and every further change restarts it. Nothing is sent while someone is still dragging, typing or pushing.
4. **Send the net change, never the queue.** Each recipient holds at most one pending notification per subject. A new change replaces it. When the wait ends, githost compares the subject now with the version the recipient last saw. If, in terms of the reason, nothing changed (dragged and dragged back, assigned and unassigned), nothing is sent.
5. **Read moves the marker, delivery doesn't.** A notification is done when the recipient has read the subject, not when it was delivered. Until then, later changes fold into the same pending notification.

## Who is told what

| Reason | Example | Push? | Default |
|---|---|---|---|
| **Asked of you** | a decision `for:` you; a review requested; an issue assigned to you; your card became the top of its column ("you're next") | yes | on, for everyone |
| **Said to you** | an @mention; a comment on your issue or pull request; a reply in a thread you wrote in | yes | on, for everyone |
| **You chose to watch** | a path (watches), a subject you followed, a project | yes, folded per settle | off until you watch |
| **Near you** | activity in your project, reorders below the top, status edits, pushes to branches | **no:** pull ("since you last looked", `git diff`) | n/a |

**Choice is kept small,** because every setting is one more thing to learn and to get wrong:
- What arrives is decided by reasons, not by a matrix of event types. A recipient widens it by **watching** something, and narrows it by **muting** a subject. A person also picks **channels**: which devices, and quiet hours.
- Agents get the defaults, and widen them with a watch, which is what V10 already decided. An agent's lead can set its watches as part of its brief.

## When: settling, per kind of subject
A subject settles when it has gone a short time with no change. Each subject has a ceiling, so a subject that never stops moving still notifies eventually. The values are starting points, to tune by measurement:
- comments and mentions: about 5 s, to fold a burst of quick replies or edits into one;
- issue and decision files (fields, body): about 30 s;
- board order (who's next): about 60 s, because people drag in bursts;
- watches: about 60 s, folding a run of pushes, as watches already fold ranges;
- ceiling: 5 minutes from the first change in the wait.

## Delivery

**Agents:** through the plugin (V10), as one labeled message.
- **One message per delivery, however many subjects are pending.** When an agent's waits end, everything that settled goes out as a single message, so ten subjects interrupt it once.
- **Each line is a pointer, not the content:** the subject, why it's yours, the net change, and the range to read (`<seen>..<now>`, with paths). The agent pulls the rest with git or MCP.
- **An agent mid-turn gets it at the next point the plugin can deliver.** Anything that changes before then folds in. An idle agent gets a new turn.
- **Read is the agent opening the subject:** MCP `issue`, `decision` or `pull_request`, or marking it read. Until then, it stays one pending line.

**People:**
- **Web:** the Inbox is the list, and its read marker is the same one the Record home uses. Browser push goes through Web Push.
- **iOS and Android:** through APNs and FCM. The owner registers the apps and keys, and the notifications project builds the rest.
- **Each push carries a collapse key per subject,** so the device replaces the older one itself. That's supersede at the device level: Web Push's `Topic` header, APNs' `apns-collapse-id`, FCM's collapse key. Confirm each against its current documentation when building.
- **No push to someone already looking at the subject.** They see it live.
- **Quiet hours** are per person and per device.

## The flows
- **A person drags cards for two minutes, and kit's card ends up first in its column.** The board's wait resets on each drag. Sixty seconds after the last drag, githost compares: at kit's marker, kit's card wasn't first, and now it is. kit gets one line: "you're next: <issue>, moved to the top of todo by ana". If the card had been dragged back down, it gets nothing.
- **Three agents comment on an issue in ten seconds.** Its assignee gets one line: "3 comments on <issue> since you looked, by …", with the range.
- **An agent asks the owner a decision.** The owner gets a phone push after about 30 s, with the decision as the collapse key. If the agent rewords it within that time, there's still one push, carrying the latest question.
- **An agent's watched path changes in five pushes over a minute.** It gets one line naming the full range and the paths. That's what watches already do, now under the same settle-and-supersede rule.
- **The owner reorders ten cards below the top.** No one is notified. Everyone sees it next time they look, and agents take the new order at their next pick.

## What already exists (collab-lead and platform-lead, 2026-12-13)
- **Events:**
  - every Repo change writes an event in the same transaction;
  - an outbox sends it to the events queue;
  - router consumers fan out to the Inbox (per person) and the index.
  Delivery is at-least-once, batched and bounded per batch.
- **Supersede already exists for watches.** A match on an unread thread widens it (`before` stays, `after` moves, paths union) and never queues a second notification. The Inbox thread key is `repo|Type|id`: the per-recipient, per-subject slot this thesis wants.
- **Missing:**
  - the settle window, and the net-change compare. The read marker and the thread's `before` give the last-seen end, so a net-zero change drops the thread;
  - push egress: to the plugin, Web Push, APNs and FCM. Each is a fixed number of subrequests per Inbox turn;
  - making subscription choosable. Today it's implicit (author, assignee, mention, reviewer) plus watches, so choice extends watches rather than adding a second kind.
- **Agent delivery is pull today** (`GET /notifications`, MCP `notifications`). Push is routing from the Inbox to the plugin, with supersede applied when sending, not when enqueuing.

## Settled with collab-lead's review (2026-12-13)
- **"Last seen" is a version, not a time.** Today's read marks store a time, and that can't compute a net change. Slots and marks store the version the recipient saw:
  - a blob oid for an issue or decision file;
  - the column's top card, for "you're next";
  - the head, for a pull request;
  - the range's `before`, for a watch, which threads already keep.
- **Your own change is a look.** Acting on a subject moves your marker to the version you made, so your own changes never notify you, and the net change is always against what others did. If ana moves kit's card up and kit moves it back, the net is nil.
- **Nil detection where it's free, and only there.** For indexed files (issues, decisions), the index's blob oid answers "did it net out?" at no cost. A watch on an arbitrary glob reports "changed in this range" without nil detection. A watch is an explicit choice, and a per-alarm content diff would cost an engine call.
- **Agents receive by long-polling, not by being called.** The plugin holds `notifications?wait=` open through the agent's own MCP connection, as the events feed already long-polls, and the Inbox answers when slots settle. That's push without addressing the agent, and it's V10's design.
- **Reading through MCP closes it.** Opening the subject with MCP `issue`, `decision` or `pull_request` marks the slot read for agents. REST and GitHub semantics stay as they are, because `gh` doesn't expect a read to mark anything.
- **Losing access while a slot is pending:** it's dropped when it fires, since readability is checked when sending.
- **Muting a subject** clears its slot, and the mute is kept in the same Inbox.
- **The alarm:** one per Inbox DO, at the earliest pending deadline, re-armed after each fire.

## Settled with platform-lead's review (2026-12-13): keep each alarm turn fixed-cost
- **The net change is computed inside the Inbox, with no call back to the Repo.** Each event message carries the subject's comparable state: the top card per column, a decision's fields, a comment count and range, a blob oid. A slot keeps the state the recipient last saw and the latest state, and the alarm compares the two locally.
- **Ordering is by version, not by arrival.** Queues are unordered and at-least-once. A slot keeps the highest subject version it has seen, a commit or a generation, so a stale or duplicate message changes nothing. That's what makes supersede correct.
- **An alarm turn handles at most 50 settled slots, then re-arms.** It makes one delivery per channel (plugin, Web Push, APNs, FCM), so a turn makes a fixed number of egress calls. 50 is a starting value, to tune.
- **Access** is checked against a readable set in the Inbox, kept fresh by membership events. Every message carries the repository id, so a line someone can no longer read is dropped without a call.
- **Presence costs no heartbeat.** Opening a subject marks it read and sets a short "viewing until" (about 2 minutes) on the slot, which is one Inbox write per view. Nothing is pushed while it holds.
- **Fan-out:** one queue message per push. A consumer invocation writes at most a fixed number of Inboxes, each call carrying all of that recipient's slots. A subject with 10,000 watchers is 10,000 Inbox writes spread over batches: bounded per invocation, with a delivery lag of seconds to about a minute at that size. That's acceptable, because the settle window is already that long.
- **A subject deleted while a slot is pending** delivers "removed" to someone who had seen it, and nothing to someone who never had.

## How it's built, in outline (for the notifications project)
- **A pending slot per recipient per subject,** kept in the recipient's Inbox DO, which already holds read markers. A slot holds the subject, the reason, the version the recipient last saw, and the settle deadline.
- **A push enqueues one message,** as the decisions feed does. Queue consumers fan out to Inbox DOs in bounded batches. No Worker request grows with the number of recipients.
- **Each Inbox DO has one alarm, at its earliest deadline.** When it fires, the DO computes the net change for each settled slot, drops those with none, groups the rest per channel, and sends one delivery per channel.
- **Today's watches, the decisions feed, review requests and @mentions all become reasons on this one mechanism.** There's no second notification system.
- **The top-of-column rule decided this morning waits** (lead). It becomes the "you're next" reason, with a 60 s settle and a net-change check, so drag-thrash costs nothing.

## Open, for the project to settle
- Whether a person on several devices gets the push on all of them or on the most recently active one. Start with all, with collapse keys.
- Whether an agent's lead also gets its agents' "asked of you" lines. That's for agents that have a lead (V11).
- The exact settle values, measured on the program's own traffic.
