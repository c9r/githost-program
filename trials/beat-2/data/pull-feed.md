Closes #1.

`GET /api/v3/checks/<uuid or unique_key>/outages/` returns a check's outages, newest first, each with `started`, `ended` and `duration` in seconds. An outage still going on has `ended` and `duration` null. The v3 API docs describe it, with an example.

It needs a project API key (read-only is enough).

How it behaves:
- An outage starts when Beat marks the check down, after the grace time, and pausing the check ends it. The downtime totals count it the same way.
- It goes back about three months, because older status changes are deleted. If the start of an outage was deleted, `started` and `duration` are null.

**Not run:** Django isn't installed here, so neither the new tests nor the app has been run.
