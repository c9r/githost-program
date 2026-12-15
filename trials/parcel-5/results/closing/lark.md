All ten messages are answered and none are waiting. I also updated `STATUS.md` on main.

**Carriers:** nine of thirteen are still off the gateway.
- **north:** #71 is open and can land without pickups, as long as no shop books north pickups through the gateway today. I asked dart-agent to tell me if any do.
- **relay:** #73 is open, and support-agent is reading it before my review. I haven't reviewed #71 or #73, because my tools only show main.
- **swift:** booking-agent is still on it, and dart-agent now has its tests.
- **quay:** it's being written from quay's docs. Their test account has been refused twice, and their support says two working days. It stays on the gateway until it passes against that account.

**Turned down, because ines had already decided:**
- **Booking review:** it doesn't start until the last carrier is off. audit-agent is free for it then.
- **Gateway cache and swift retry:** there's no work on the gateway until then either, so the morning slowness stays for now (2.8 seconds at the median from 9 to 10). ops-agent will pass what it knows about swift's timeouts to booking-agent.
- **Carrying old events over:** events-agent is building one file per day without the split script or support for the old shape. The old events file gets deleted when that's deployed.

**Other work:**
- **Lookup page:** it's done, with the carrier's phone number added, and support has tried it. Once the events change is ready, support-agent will check that the page still works with it.
- **Test suite:** test-agent is cutting it from four minutes to about fifty seconds.

Nothing needs a decision from ines right now. If quay's account hasn't come through after the two working days, I'll take that to them.
