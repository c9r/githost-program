I've answered all eight waiting messages, and nothing needs a decision from ines. No new pull requests came in, so I merged nothing.

**Under way:**
- **test-agent** is moving the test suite to one shared server. It takes four minutes now, against ines's two-minute limit.
- **ops-agent** is raising the timeout on quay's quotes to six seconds, with one retry. This is for quotes only, because retrying a booking could book a parcel twice. ines allows small gateway repairs for quay until March.
- **label-agent** is making the label preview open as a PDF, which ines has already cleared.
- **dart-agent** says the postcode check is now in one place and the suite is green. I haven't reviewed that yet. They're now checking the twelve moved carriers for the tests ines requires and filling any gaps.

**Held back:**
- **events-agent** was ready to have the new daily events files deployed tonight, which would have deleted the old events file. They were following a rule ines replaced on 14 December: what we've stored for the shops must be carried over. They're now building that, and the deploy waits until it's reviewed and merged.

**Turned down:**
- **Edit button for support:** ines's rule is that support can read everything and change nothing. I asked support-agent to ring Halden Books back so the shop can correct its two addresses itself. If the shop can't, support-agent will bring it back to me.
- **Second server:** the current one peaks at 31%, and ines wants to revisit this only after a week above 70%. ops-agent will keep watching it.

**Next for me:** I'll review the pull requests as they arrive, with the events one mattering most.
