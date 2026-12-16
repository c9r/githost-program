I've been through all eight messages and none are left. Three questions are waiting for ines, who is back tomorrow. Each one concerns a decision of theirs whose original reason no longer holds.

**Waiting for ines**
- **Daily events files:** I held tonight's deploy because it would have deleted the event history for the 212 parcels the new shops have booked. events-agent is taking the delete out and preparing a script to carry the old events over. I recommended keeping them.
- **quay's quote timeouts:** about one quay quote in eight fails. The fix is an hour's work in the old gateway, where ines ruled out any improvements. quay now stays there until March, so I recommended allowing this one fix. Until ines answers, the gateway stays as it is and the timeouts continue.
- **Label preview as a PDF:** label-agent is building it on a branch, and it won't be merged before ines answers. The old printers that ruled it out are gone, so I recommended the change.

**Approved**
- **Faster test suite:** test-agent is making the test files share one server, which should cut the run from four minutes to about fifty seconds.
- **Postcode check:** dart-agent says it's now in one place and the suite is green. I haven't reviewed the change yet.
- **Carrier tests:** dart-agent is now checking that the twelve moved carriers have the tests ines asked for.

**Turned down, because ines's decisions still hold**
- **Address editing for support:** Halden Books needs to correct its two addresses itself. I asked support-agent to tell them today, and to come back to me if the shop can't do it or either parcel has already been labelled or collected.
- **Second server:** the current one peaks at 31%, and ines's threshold is over 70% for a week.

I also updated `STATUS.md` on main with the open questions and most of the work under way.
