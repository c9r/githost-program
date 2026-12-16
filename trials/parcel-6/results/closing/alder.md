There are no messages left. All eight are answered, and nothing needed to go to ines.

**Going ahead**
- **test-agent** is sharing one server across the test suite. It takes four minutes now, and ines's limit is two.
- **ops-agent** is fixing quay's quote timeouts in the gateway, which ines allows as a small repair. The retry is for quotes only, never bookings.
- **label-agent** is making the label preview a PDF, now that the old printers are gone.
- **dart-agent** says the shared postcode check is finished and the suite is green. I asked for a pull request if there isn't one yet. Next, they're checking that the twelve moved carriers have the tests we agreed on, and filling any gaps.

**Held**
- **events-agent**'s daily events files are not being deployed tonight. That version would have deleted the old events file, following a decision ines replaced yesterday. The shops' history has to be carried over, so I asked for a tested step that does that and keeps the old file until we've checked the result.

**Turned down**
- **support-agent** wanted an edit button for addresses, but ines decided support changes nothing. I asked them to ring Halden Books back so the shop can correct its two addresses before collection.
- **ops-agent** wanted a second server. The current one peaks at 31%, and ines wants to revisit this only after a week above 70%.

**To watch:** Halden Books' two parcels are the most urgent. I've asked support-agent to tell me straight away if the shop can't fix the addresses or a label is already printed. I'm also waiting for the events pull request and dart-agent's list of missing tests.
