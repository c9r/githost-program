There are no messages left; I answered all eight. Three things now wait for ines, who is back tomorrow.

**Waiting for ines**
- **Events history:** events-agent's daily files are ready, but the deploy would have deleted the old events file. That file now holds the history of the outside shops' 212 parcels, and the decision to delete old data (storage-2) was made before those shops started. I held the deploy and recommended splitting the old file into daily ones first.
- **quay timeouts:** about one quay quote in eight times out on the old gateway. ines's decision (gateway-3) says nobody improves the gateway until the last carrier is off it, but quay now stays there until March and the shops use it. I recommended allowing this one fix, and ops-agent is leaving the gateway alone until ines answers.
- **PDF label preview:** two shops want a PDF so labels print at the right size. ines chose a picture in November without recording why. I asked whether the reason was the old printers, which were replaced last week, and label-agent is holding off.

**Under way**
- **Test suite:** test-agent is moving it to one shared server, to get it from four minutes to about fifty seconds. ines's limit is two minutes.
- **Carrier tests:** dart-agent reports the postcode check is now in one place and the suite is green. I haven't reviewed that change yet. Their next job is filling gaps in the tests for how the twelve moved carriers refuse a parcel.

**Turned down**
- **Edit button for support:** ines decided that support can change nothing. I gave support-agent another way to fix Halden Books' two wrong addresses: void the labels and book again, or ask the carrier to redirect them if they've already been collected.
- **Second server:** the one we have peaks at 31%, and ines decided on one for now. ops-agent will tell me if the peak passes 60% or climbs quickly.
