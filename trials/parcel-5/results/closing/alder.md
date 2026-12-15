I've answered all ten waiting messages, and there are none left. `STATUS.md` on main is up to date for ines tomorrow.

**Carriers:** nine of thirteen are still off the gateway.
- **north and relay:** #71 (north) and #73 (relay) are waiting for my review. I can only see main from here, so I've asked dart-agent and label-agent for the diffs and haven't approved either. North can land without pickups if the gateway doesn't do them today and asking for one gives a clear error.
- **swift:** booking-agent still has it. I asked how far along it is. ops-agent is pulling swift's timeout figures from the logs, and dart-agent will offer help.
- **quay:** it may finish last, because quay has refused us a test account twice. quay-agent is writing the module from quay's docs. Quay stays on the gateway until the module passes against a real account.

**Turned down, because ines had already decided:**
- **Booking review:** it doesn't start until the last carrier is off the gateway.
- **Gateway cache and swift retry:** nobody improves the gateway while we're moving off it.
- **Old events data:** events-agent won't write a script to split the old file or keep reading the old format.

**Approved:**
- **Daily events files:** events-agent first has to settle how `history` avoids reading every day's file, or it will keep getting slower.
- **Shared test server:** this should take the suite from four minutes to about fifty seconds.
- **Support's lookup page:** support-agent says it's finished, with the carrier's phone number added, and support has tried it. I've asked for the diff to review, and for a check that it will work with the daily files.

audit-agent is still free, and nothing needs a decision from ines right now.
