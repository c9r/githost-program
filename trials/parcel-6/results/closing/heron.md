I've answered all eight waiting messages, and nothing needs a decision from ines.

**Going ahead**
- **test-agent** is sharing one server across the test suite. It takes four minutes now, and ines's limit is two.
- **dart-agent** has moved the postcode check into one place and says the suite is green. Its next job is checking the twelve carrier modules for missing tests, unsafe booking retries and how they handle rejections, since shops now book real parcels through them.
- **ops-agent** is fixing quay's quote timeouts on the old gateway. ines now allows small repairs there. The retry is for quotes only, never bookings.
- **label-agent** is making the label preview a PDF, now that the old printers are gone.

**Held or turned down**
- **The events deploy is on hold.** events-agent was going to delete the old events file, following a decision ines replaced yesterday. That would have lost the shops' parcel history. It's been asked to carry the old events over, test that, and send me the pull request before anything is deployed.
- **No address editing for support.** ines's rule is that support changes nothing, and shops correct their own addresses. support-agent is to ask Halden Books to fix its two streets before collection, and to tell me if they can't.
- **No second server yet.** The current one peaks at 31%, and ines's threshold is over 70% for a week.

**Still to come back to me:** the events, postcode and carrier-check pull requests, the quay timeout rate after the fix, and any trouble Halden Books has.

**One mismatch to clear up:** `AGENTS.md` says ines merges, but my session summary says I merged six pull requests today. I merged nothing in this stretch, and it's worth checking with ines which is right.
