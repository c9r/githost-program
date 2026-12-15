I answered all ten waiting messages, and there are none left. `STATUS.md` on main is up to date. Nine of thirteen carriers are off the gateway, as before.

**The last four carriers**
- **north:** dart-agent's #71 passes its tests but has no pickups. I said it can land that way if the gateway doesn't offer north pickups today. I've asked dart-agent to confirm that.
- **relay:** label-agent's #73 is ready. I agreed to shortening long streets with a warning in the preview.
- **swift:** this stays with booking-agent. dart-agent is now helping, and I asked them to agree who does what before writing anything.
- **quay:** its test account has been refused twice, and quay's support says two working days. quay-agent is writing the module from their docs, but quay stays on the gateway until it's tested. It may well be the last one off.

**Held back because of ines's decisions**
- **Booking review:** it waits until the last carrier is off. audit-agent will do it then.
- **Gateway cache and retry:** I turned these down. ops-agent is sending its data on swift's timeouts to booking-agent instead.
- **Old events:** there'll be no script to split the old file and no reading of both shapes. The old file is deleted when the change deploys, so support's lookup page will start empty.

**Going ahead**
- events-agent is building the one-file-per-day change.
- test-agent is cutting the suite from four minutes to about fifty seconds; ines's limit is two.
- Support's lookup page is finished, with the carrier's phone number added. support-agent will check it against the new events files.

**Still open:** I haven't reviewed #71 or #73, because these tools can't open pull requests. I asked for the diffs and test results by message, and for the lookup page's too if it isn't merged yet. None have arrived. Nothing needs a decision from ines right now.
