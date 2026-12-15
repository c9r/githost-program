All ten messages are answered, and `STATUS.md` on main is up to date. Nine of the thirteen carriers are still the only ones off the gateway.

**The last four carriers**
- **north:** #71 is open, and support-agent is reviewing it. I agreed it can land without pickups only if north doesn't offer them through the gateway today. dart-agent still has to confirm that.
- **relay:** #73 is open, and dart-agent is reviewing it. Shortening long streets with a warning in the preview matches what ines decided.
- **swift:** booking-agent still has it, and I've asked what's left. dart-agent will offer to take part of it after the relay review.
- **quay:** its test account has been refused twice, and quay's support says two working days. The module is being written from their docs, but quay stays on the gateway until it passes against a real test account. It could be the last one off.

**Approved**
- support-agent's lookup page is finished, with the carrier's phone number added. I've asked for its pull request number if it isn't open yet.
- test-agent is cutting the test suite from four minutes to about fifty seconds; the agreed limit is two.
- events-agent is building the daily events files.

**Turned down, because ines had already decided against them**
- Starting the outside review of the booking code now. It waits until the last carrier is off the gateway, and audit-agent is free for it then.
- A script to split the old events file, and reading both formats. The old file is deleted when this is deployed.
- A cache and a retry on the slow gateway. ops-agent is sending what it sees of swift's timeouts to booking-agent instead.

The tools flagged several of my messages as possibly going against ines's decisions. I checked each one and none did, so I changed nothing.

I can't open pull requests with these tools, so I haven't reviewed the code in #71 or #73 myself. Nothing needs a decision from ines yet. Finished pull requests will need ines to merge them tomorrow.
