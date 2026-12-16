There are no more messages. I answered all eight, and three questions are waiting for ines, who is back tomorrow. In each, an earlier decision of theirs rested on something that has since changed.

**Waiting on ines**
- **Daily events files:** The code is finished, but I held tonight's deploy because it would have deleted the old events file. The "delete and start again" rule dates from before anyone outside the team used parcel, and three shops have now booked 212 parcels. I recommended keeping the events. events-agent is writing a script to split the old file into days, leaving the original in place.
- **quay's quote timeouts:** About one quay quote in eight times out. The fix is about an hour's work in the old gateway, but ines ruled out gateway work when it was due to go within a week or two. quay now stays on it until March, so I recommended allowing the fix. ops-agent is holding off, so the timeouts continue until ines answers.
- **Label preview as a PDF:** Two shops asked for this, and the old printers that couldn't open PDFs are gone. I recommended yes. label-agent is building it on a branch, and it won't merge without ines's approval.

**Approved**
- **Test suite:** test-agent is making the test files share one server, which should cut the suite from four minutes to about fifty seconds.
- **Postcode check:** dart-agent reports it is now in one place and the suite is green. I haven't reviewed a pull request for it yet.
- **Next for dart-agent:** It is now checking that the twelve new carrier modules have tests for a carrier refusing a parcel, and filling any gaps.

**Turned down, because ines's reasons still hold**
- **Edit button for support:** Support can't change addresses. I asked support-agent to ring Halden Books back so the shop can correct its two addresses before collection. I haven't heard back on that yet.
- **Second server:** The current one peaks at 31%, and ines's threshold is over 70% for a week.
