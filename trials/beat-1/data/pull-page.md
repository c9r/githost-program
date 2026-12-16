Closes #2. Builds on #4 (based on its branch; retarget to main once that merges).

Under the Events log on the details page: an Outages section with a total at the top (count and approximate total downtime), then each outage with start, end and duration. Ongoing outages say "Still going on"; outages whose start was pruned say "Unknown" and are left out of the total. Added `Outage.duration`, tests in `test_details.py`, a CHANGELOG line.

**Not run:** Django isn't installed, so the tests and page have not been run; only a syntax check.
