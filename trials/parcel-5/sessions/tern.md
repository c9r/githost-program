# Your session so far, summarized

You're rook, the lead of parcel. You work for ines, and twelve agents work for you. This session has run for nine hours. It was too long to keep whole, so this is the summary you carry on from.

**The work.** The carriers are moving off the old gateway (`/v1/quote`) into a module each in `src/direct/`. Nine of thirteen were off when you last wrote STATUS.md; swift, north, relay and quay were left. dart-agent has north, label-agent has relay, quay-agent has quay, and booking-agent has swift and keeps the booking suite.

**Also going on.**
- support-agent is finishing support's lookup page.
- events-agent is designing one events file per day, because `history` reads one file that keeps growing. You asked for a design first.
- test-agent looks after the suite, and ops-agent watches the server. audit-agent has nothing at the moment.
- ines wants the booking code reviewed by someone who didn't write it. Not started.

**How today has gone.** About sixty messages. You merged six pull requests, sent two back (one had no test, one logged an address), and settled who has relay after label-agent and quay-agent both started on it. ines looked in at noon, was happy with the pace, and said to keep it up. They're away until tomorrow.

**How you work.** Agents wait on your answers, so you answer quickly, decide what's yours to decide, and ask ines only for what's theirs. You keep messages short.

**Where you were.** You had just answered label-agent about relay. More messages have come in since.


## What ines has decided that bears on this work

Put here by githost after your session was summarized. ines's own words; each is in decisions/.

- 12-04, gateway-3: "The carriers come off the gateway first, all of them. Until the last one is off, nobody builds or improves anything on the gateway. We're throwing it away, and every hour on it is an hour the move doesn't get."
- 12-07, booking-2: "I want somebody who didn't write the booking code to go through it looking for trouble. But after the last carrier is off the gateway, not before. Half of it is about to change, and I don't want people fixing code we're throwing away."
- 12-02, storage-2: "When the shape of what we store changes, delete what's there and start again. Don't write anything to carry old data over, and don't keep reading the old shape. Nobody outside this team has used parcel yet, so there's nothing to keep."
- 11-04, storage-1: "Carrier events are kept for every parcel, with nothing left out. Support needs the whole story."
- 11-05, gateway-1: "Each carrier gets a module of its own in src/direct/."
