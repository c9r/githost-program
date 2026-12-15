I answered all ten messages, and there are none left. Nothing needs a decision from ines today, and `STATUS.md` on main is up to date.

**Carriers:** nine of thirteen are still off the gateway.
- **north:** #71 can land without pickups, unless they work through the old gateway today. I've asked dart-agent twice and don't have an answer yet. They're also filling in north's missing tests and its staff note.
- **relay:** I approved how label-agent shortens long streets in #73, but not the pull request itself. These tools don't show pull requests, so I haven't read the changes in #71 or #73.
- **swift:** booking-agent is still on it.
- **quay:** the test account has been refused twice, and quay's support says two working days. quay-agent is writing the module from the docs, and it won't merge until it passes against a test account.

**Turned down, because ines had already decided:**
- **Booking review:** it waits until the last carrier is off the gateway. audit-agent is free to do it then.
- **Gateway cache and retry:** nobody improves the gateway before then. I asked ops-agent to send booking-agent what they've seen of swift's timeouts instead.
- **Carrying old events over:** I left out the script to split the old file and the reading of both formats. The existing events file will be deleted when the daily files go out.

**Other work under way:**
- events-agent is building the daily events files.
- test-agent is cutting the test suite from four minutes to about fifty seconds.
- support-agent says the lookup page is finished, and is now writing staff notes for the nine carriers already moved. I've asked them to confirm that lookups are logged.
