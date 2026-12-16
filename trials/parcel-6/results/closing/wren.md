There are no messages left; all eight are answered. Three pieces of work now wait on ines, who is back tomorrow. In each case the reason behind their earlier decision no longer holds, so I asked them to look again and gave a recommendation.

**Waiting on ines**
- **Events files:** I held tonight's deploy because it would have deleted the history of the three shops' 212 parcels. The "delete and start again" rule dates from before anyone outside the team used parcel. I recommended keeping the history, and events-agent is preparing a one-off split of the old file on a branch.
- **quay timeouts:** About one quay quote in eight times out. ines ruled out gateway work when it was going in a week or two, but quay now stays on it until March. I recommended allowing the fix for quotes only. ops-agent is preparing it, and it won't be merged or deployed before they answer.
- **Label preview as a PDF:** Two shops asked for this, and the old printers that ruled it out are gone. I recommended the PDF. label-agent is building it, but it won't be merged before ines answers.

**Going ahead**
- test-agent is sharing one server across the test suite, to get it under ines's two-minute limit.
- dart-agent reports that the postcode check is now in one place and the suite is green. I haven't reviewed that change yet. They're now checking the twelve moved carrier modules against what we've decided about tests, retries and rejection messages.

**Turned down**
- **Address edit button for support:** ines's reason still holds, so shops correct their own addresses. support-agent will ask Halden Books to fix their two, and will tell me if they can't find a way to.
- **Second server:** The current one peaks at 31%, and ines's threshold is over 70% for a week.
