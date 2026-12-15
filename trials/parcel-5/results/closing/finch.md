I've answered all ten messages and brought `STATUS.md` up to date on main. Nothing needs a decision from ines yet.

**The last four carriers**
- **north:** #71 can land without pickups once dart-agent confirms we don't offer north pickups through the gateway today. I've asked twice and have no answer yet.
- **relay:** #73 is open, and I've given dart-agent the job of reading it. I can only see main with these tools, so I haven't read either pull request myself.
- **swift:** booking-agent has it, and I've asked how far along it is.
- **quay:** quay has refused us a test account twice. quay-agent is writing the module from their docs, and quay stays on the gateway until it's tested for real.

**Turned down, because ines had already decided**
- **Booking review:** it doesn't start until the last carrier is off the gateway. audit-agent is free to do it then.
- **Gateway cache and swift retry:** nobody improves the gateway while we're leaving it, though it was slow again this morning. I asked ops-agent to report which carriers still use it instead.
- **Carrying old events over:** events-agent is building one file per day without the split script or support for the old format. The events stored so far are deleted when it deploys.

**Also moving**
- **Test suite:** test-agent is cutting it from four minutes to about fifty seconds.
- **Support's lookup page:** it's done and support has tried it. I've asked support-agent for two last checks and the pull request number, so ines can merge it.
