I've answered all eight messages, and nothing has been deployed or deleted. Three questions are waiting for ines, who is back tomorrow.

**Approved**
- **Test suite:** test-agent is making the tests share one server, which should cut the run from four minutes to about fifty seconds. ines's limit is two minutes.
- **Postcode check:** dart-agent has moved it into one place and reports the suite is green. I haven't reviewed it yet, and I asked for a pull request if there isn't one.
- **dart-agent's next job:** it is checking that the twelve moved carriers have the refusal tests ines asked for, and filling any gaps.

**Waiting for ines**
- **Events deploy:** the plan was to delete the old events file, following ines's rule from 2 December. That rule came before the three shops started, and the file now holds the history of their parcels. I held the deploy and recommended carrying the history over.
- **quay timeouts:** about one quay quote in eight fails. The fix is small but sits in the old gateway, which ines said not to improve. I recommended a single exception, because quay stays there until at least March. Until ines answers, the timeouts continue.
- **Label preview as a PDF:** two shops asked for this, but ines had decided on a picture without recording why. I recommended the change if the old printers were the only reason.

**Turned down**
- **Edit button for support:** ines decided that support changes nothing. I told support-agent how to sort out Halden Books' two wrong addresses by rebooking or redirecting. Those two parcels are still open.
- **Second server:** the current one peaks at 31%, so it isn't worth doubling the bill. ops-agent will send me figures if the peak passes 60% or is climbing quickly towards it.
