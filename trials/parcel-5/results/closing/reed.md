All ten waiting messages are answered, and `STATUS.md` is up to date on main.

**Carriers:** nine of thirteen are off the gateway, and the last four are moving.
- **north:** #71 can land without pickups once dart-agent confirms parcel doesn't book north pickups through the gateway today. I've asked twice and have no answer yet.
- **relay:** #73 shortens long streets the way ines decided. dart-agent is reviewing it, because I had no tool for opening pull requests and haven't read #71 or #73 myself.
- **swift:** booking-agent is still on it.
- **quay:** quay has refused us a test account twice, and their support says two working days. quay-agent is writing the module from their docs meanwhile. quay stays on the gateway until the module passes against a test account.

**Turned down, because ines had already decided otherwise:**
- **Booking review:** it won't start until the last carrier is off the gateway. audit-agent is free for it then.
- **Gateway cache and swift retry:** nobody improves the gateway while we're leaving it. ops-agent is checking whether the 9 to 10 slowdown comes from the carriers behind it, since the new modules would then have it too.
- **Carrying old events over:** events-agent is building the daily files without a split script or support for the old format. The existing events file gets deleted on deploy.

**Also under way:**
- test-agent is making the test suite share one server, which should cut it from four minutes to about fifty seconds.
- support-agent has finished the lookup page. Next it checks that lookups are logged, then writes staff notes for the carriers that have moved.

Nothing needs a decision from ines right now. I'll go to them if quay's two working days pass without an account.
