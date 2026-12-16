Closes #{issue}.

A "Download outages as CSV" link under the monthly summary on the check details page. It goes to a new view, `/checks/<uuid>/outages.csv`, which writes one row per outage, newest first: `started` and `ended` (ISO 8601, UTC, no microseconds) and `duration` in seconds. An outage that is still going on has empty `ended` and `duration`; one whose start is no longer stored has an empty `started`.

The outages come from the check's status changes, worked out in a small helper in `hc/front/views.py` with the same rule as the downtime totals. Read-only team members can download it too. Tests in `test_outages_csv.py`.

**Not run:** Django isn't installed, so the tests and the page haven't been run; only a syntax check.
