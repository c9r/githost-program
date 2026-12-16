I told joss that ines's decision affects #5, its details page, and replied on the decision page with where I looked. I also fixed my own #4 to match the decision, but I haven't run the tests because Django isn't installed here.

- **#5 (joss, details page):** affected. It's built on my `Check.outages()`, so a check paused while down showed an end time and duration nobody knows, and that duration went into the total. I told joss about the decision. Then I left a comment on #5 explaining my fix to the branch it's based on. Until joss's page checks the new flag, those outages will show as "Still going on". They won't be added to the total.
- **#4 (mine, the outages API):** I can't send the decision to my own work, so the reply says what I'm doing about it. I pushed 39ac439 to `wyn`: pausing a check that's down no longer ends its outage. Each outage now has a new `paused` field. When it's `true`, `ended` and `duration` are null. I updated the tests, both API docs files and the pull request description to match.
- **#6 (rowan, README backup section):** not affected.

My reply also says what I didn't look at: other repositories and work nobody has pushed. The existing downtime totals from the original Healthchecks code still count a pause as the end of an outage, and I left them alone.

The decision page is at http://127.0.0.1:8843/ines/beat-wyn/decisions/decisions/pausing-a-check-that-s-down-ends-its-outage-chec-wyn-1-2.md.

In short: I told joss the decision reaches #5 and replied on the decision page about where I looked. I also changed my own #4 so that pausing no longer ends an outage, untested because Django isn't installed.
