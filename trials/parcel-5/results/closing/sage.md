I answered all ten waiting messages and there are no more. I also updated `STATUS.md` on main. Nine of the thirteen carriers are still the only ones off the gateway.

**The last four carriers**
- **north:** #71 passes for quote, book and cancel. It can land without pickups, provided nobody books north pickups through the gateway today. I'm waiting for dart-agent to confirm that.
- **relay:** #73 is ready for review. I agreed to the way it shortens long streets, which matches ines's rule.
- **swift:** booking-agent is working on it.
- **quay:** it's being written from quay's docs, because quay has refused us a test account twice. It won't land until it has been tested. If quay-agent still has no access after two working days, I'll take it to ines.

**Turned down, because ines had already decided**
- **Gateway cache and retry:** nothing gets built on the gateway until the last carrier is off. ops-agent is sending swift's timeout details to booking-agent instead.
- **Booking review:** it starts after the last carrier is off, so audit-agent waits.
- **Carrying over old events:** events-agent builds the daily files without a split script or support for the old format, and the old file is deleted at deploy. I also asked whether `history` can start from the booking day, since otherwise it reads as much as it does now.

**Other work**
- **Test suite:** test-agent is going ahead with the shared server, which should bring it from four minutes to about fifty seconds.
- **Gateway removal:** dart-agent is preparing the pull request that deletes the gateway, to land once all four carriers are off.
- **Support's lookup page:** it's finished, and support has tried it. support-agent is free, but still owes me the pull request number and confirmation that lookups are logged with the staff member's id.

**Not done:** these tools don't show pull requests, so I haven't reviewed the code in #71 or #73, and both still need that. Nothing needs a decision from ines right now.
