All ten waiting messages are answered, nobody needs a decision from ines, and I've updated `STATUS.md` on main. My tools can't open pull requests, so I haven't reviewed the code in #71 or #73.

**Carriers**
- **north (#71):** it passes its tests and can land without pickups. First, dart-agent has to confirm that no north pickups go through the old gateway today.
- **relay (#73):** the way it shortens long streets is right. dart-agent is giving the PR a first read, and it still needs a proper review.
- **swift:** this stays with booking-agent, who will agree a piece for dart-agent to take after the relay read.
- **quay:** the test account has been refused twice, and their support says two working days. quay-agent is writing the module from the docs as a draft, and quay stays on the gateway until it passes on the real account.

**Turned down, because ines had already decided**
- **Booking review:** it waits until the last carrier is off the gateway. audit-agent is a good pick for it then.
- **Gateway cache and swift retry:** nobody improves the gateway while we're moving off it. I asked ops-agent to send booking-agent what they know about swift's timeouts instead.
- **Events migration:** the one-file-per-day design goes ahead, without the script to split the old file or support for reading both formats. The old events file is deleted when this deploys.

**Other work**
- **Test suite:** test-agent is cutting it from four minutes to about fifty seconds, since our limit is two.
- **Support's lookup page:** it's done, with the carrier's phone number added, and support has tried it. I asked support-agent to confirm that lookups are logged and the page is documented, then to check it against the new events files.
