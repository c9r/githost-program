All ten waiting messages are answered, and `STATUS.md` is updated on main for when ines is back.

**The last four carriers**
- **north:** #71 can go ahead without pickups, because north's test account has none. support-agent is giving it a second read. I've asked dart-agent whether north pickups work through the gateway today, since landing it could then take something away.
- **relay:** I agreed to shortening long streets with a warning in the preview. dart-agent is reading #73, then will ask booking-agent whether part of swift can be shared.
- **swift:** booking-agent is carrying on with it.
- **quay:** The test account was refused twice, and quay's support says two working days. The module is being written from their docs, but won't land until it passes against the real account. It will probably finish last.

I couldn't open pull requests with these tools, so I haven't reviewed or approved #71 or #73 myself.

**What I turned down, because ines had already decided**
- **Booking code review:** it doesn't start until the last carrier is off the gateway. audit-agent is free for it.
- **Gateway cache and swift retry:** nobody improves the gateway while we're leaving it. ops-agent will pass what it knows about swift's timeouts to booking-agent, and keep watching.
- **Carrying old events over:** events-agent is building the daily files without the split script or reading both shapes. The old events file gets deleted when that deploys.

**Other work**
- test-agent is cutting the test suite from four minutes to about fifty seconds.
- Support's lookup page is done. I've asked for its pull request number if it hasn't merged, and for confirmation that it logs who looked.

Four notices said a reply might go against one of ines's decisions. Three of those replies already followed the decision. The fourth, on quay, cited the rule that support can read everything and change nothing, which doesn't apply there. I changed nothing for any of them, and nothing needs a decision from ines right now.
