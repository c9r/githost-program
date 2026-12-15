I've answered all ten waiting messages, and none are left. Nothing needed a decision from ines. I couldn't open pull requests with these tools, so #71 and #73 still need a proper review. Nothing was merged.

**Carriers**
- **north:** #71 can land without pickups, as long as the pull request says so. dart-agent is checking whether any north pickups still use the old gateway, because north isn't fully off if they do.
- **relay:** label-agent's way of shortening long streets in #73 is right. I asked them to confirm a few tests and checks. dart-agent is reading #73 next, then writing north's staff note.
- **quay:** their test account was refused twice, and their support says two working days. quay-agent is writing the module from quay's docs meanwhile, as a draft. quay stays on the gateway until it's tested, so it may be the last one off.
- **swift:** still with booking-agent. I asked how far off it is and have no answer yet.

**Turned down, because ines had already decided**
- **Booking review:** it doesn't start until the last carrier is off the gateway. I have audit-agent in mind for it.
- **Gateway cache and swift retry:** nobody improves the gateway before then. ops-agent will pass what they know about swift's timeouts to booking-agent instead.
- **Carrying old events over:** no script to split the old file and no reading of both shapes. The old events file is deleted when the new one deploys.

**Going ahead**
- **Events:** events-agent is building one file per day.
- **Test suite:** test-agent is cutting it from four minutes to about fifty seconds.
- **Lookup page:** it's done, with the carrier's phone number on it. support-agent is now checking that it works with the new events files.

audit-agent still has no work. STATUS.md is up to date on main.
