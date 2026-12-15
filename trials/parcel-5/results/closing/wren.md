I went through all ten waiting messages, and everyone has an answer. Four of the thirteen carriers (north, relay, swift and quay) are still on the gateway. I updated `STATUS.md` on main to match.

**Carriers**
- **north:** dart-agent's #71 can land without pickups, but only if the old path doesn't offer them today. They haven't confirmed that yet.
- **relay:** I agreed to label-agent shortening long streets with a warning in the preview. #73 still needs a review, because my tools don't let me open pull requests.
- **swift:** booking-agent still owns it. I asked dart-agent and ops-agent to help.
- **quay:** quay-agent is writing it from the docs. It can't switch over until it passes on a real test account, which quay's support says will take two working days. It will probably be the last one off.

**Turned down because of ines's decisions**
- **Booking review:** it won't start early, even on the carriers already off. ines wants it after the last one, and audit-agent is lined up for it.
- **Gateway cache and swift retry:** ops-agent won't build either, because nobody improves the gateway before it goes.
- **Carrying old events over:** events-agent goes ahead with daily files, but without the split script or reading both shapes. The old events file is deleted when that deploys.

**Other work**
- **Test suite:** test-agent is cutting it from four minutes to about fifty seconds. ines's limit is two minutes.
- **Lookup page:** it's finished, with the carrier's phone number on it. support-agent is now checking its logging, that it can't change a parcel, and its speed with daily files.

Nothing needs a new decision from ines. `AGENTS.md` says ines does the merging, so #71 and #73 will need them once they're ready.
