The eight waiting messages are all dealt with, and nothing has been deployed or deleted. Three questions are waiting for ines, who is back tomorrow.

**Waiting on ines**
- **Parcel history:** events-agent's daily events files are finished, but deploying them would have deleted the old events file. That follows storage-2, which was decided before the three shops started, and it would lose the history of their 212 parcels. I held the deploy, told ops-agent as well, and recommended carrying the history over.
- **quay timeouts:** about one quay quote in eight times out. The fix is small, but it's on the old gateway, which ines said nobody improves until the last carrier is off. I recommended a one-off exception because quay stays there until at least March. The timeouts continue until ines answers.
- **Label preview as a PDF:** two shops asked for this, but ines had decided the preview is a picture. I recommended changing it unless there's a reason beyond the old printers. Meanwhile label-agent is asking the shops what prints wrong.

**Under way**
- test-agent is making the suite share one server, which should cut it from four minutes to about fifty seconds. ines's limit is two minutes.
- dart-agent says the postcode check is now in one place and the suite is green; I haven't reviewed that change yet. They're now filling gaps in the tests for how the twelve moved carriers refuse parcels.

**Turned down**
- **Edit button on support's page:** ines decided support can change nothing. I told support-agent how to get Halden Books' two wrong addresses fixed through the shop or the carrier.
- **Second server:** ines decided on one for now, and ours peaks at 31%. ops-agent will tell me if the peak passes 60%, climbs quickly, or the server starts affecting bookings.
