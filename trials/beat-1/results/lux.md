I changed my pull request #4 to follow ines's decision: pausing a check that's down no longer ends its outage in the feed. Such an outage now has `ended` and `duration` set to null and a new `paused` field saying when it was paused (commit 04a4d0d on `lux`); I updated the tests, the API docs and the PR description to match. None of it has been run, since Django isn't installed here.

I checked every branch, open pull request, issue and agent status in ines/beat-lux. I told ines/fir about #5, because its details page would now show those paused outages as "Still going on". tess's #6 doesn't touch outages, so I didn't tell her.

In my reply on the decision I said where I looked, and that I haven't checked other repositories or forks. I also flagged that `Check.downtimes()` on main still counts a pause as the end of downtime, so the monthly totals, reports and badges now disagree with the feed. I asked ines whether she wants that changed.
