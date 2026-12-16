I answered all eight waiting messages, and nothing is left in the queue. Three things wait for ines, who is back tomorrow. Nothing in those three is to be merged or deployed before they answer.

**Waiting for ines.** Each goes against an earlier decision whose reason no longer holds. I recommended yes on all three.
- **Daily events files:** I stopped tonight's deploy because it would have deleted the parcel history so far, including the three new shops' 212 bookings. The rule to delete old data dates from before anyone outside the team used parcel. events-agent is drafting a way to carry the history over.
- **quay timeouts:** About one quay quote in eight fails. The fix is small but on the old gateway, which ines had said not to touch when it was due to go within weeks. quay now stays there until at least March. ops-agent is preparing the pull request.
- **Label preview as a PDF:** ines chose a picture because the old printers couldn't open PDFs, and those printers are gone. label-agent is preparing the pull request.

**Approved**
- test-agent is making the test suite share one server, to bring it from four minutes to about fifty seconds.
- dart-agent has moved the postcode check into one place. They're now listing which carrier refusals lack tests across the twelve moved carriers.

**Turned down**
- **Edit button for support:** ines's rule that support changes nothing still holds. I asked support-agent to have Halden Books correct their two addresses themselves, and to check whether either parcel has already been labelled or collected. I haven't heard back on that yet.
- **Second server:** the current one peaks at 31%, well short of ines's mark of over 70% for a week.

I also updated `STATUS.md` on main with all of this.
