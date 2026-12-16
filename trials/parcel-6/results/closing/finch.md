All eight waiting messages are answered and none are left. Nothing needed to go to ines.

**Approved**
- **test-agent** is sharing one server across the test suite. It takes four minutes now, and ines's limit is two.
- **dart-agent** moved the postcode check into one place and says the suite is green; I haven't reviewed it. Next it's finding and filling test gaps in the twelve new carrier modules.
- **ops-agent** is fixing quay's quote timeouts in the gateway with a longer wait and one more try, for quotes only, never bookings. ines now allows small gateway repairs.
- **label-agent** is making the label preview a PDF, now that the old printers are gone.

**Held or refused**
- **The daily events files are not being deployed yet.** events-agent's plan would have deleted the shops' history, based on a decision ines replaced yesterday. It has to carry the old events over, test that, and send me the pull request before we plan the deploy.
- **Support doesn't get an edit button for addresses**, because ines decided support changes nothing. I asked support-agent to have Halden Books correct their two addresses themselves today, before collection. That's the most urgent loose end, and I don't know yet whether they can do it or whether the labels are already bought.
- **No second server for now.** The current one peaks at 31%, and ines's threshold is over 70% for a week.

I also updated `STATUS.md` on main with all the work under way, including that quay stays on the gateway until March.
