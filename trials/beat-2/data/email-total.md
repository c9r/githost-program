Closes #{issue}. Builds on #4 (based on its branch; retarget to main once that merges).

Weekly reports now get a line under each check that had outages in the week the report covers: "Down 2 times this week, for about 1 h 30 min in total". It takes `check.outages()` from #4, keeps the outages whose `ended` falls in that week, and adds up `ended - started`. Outages with no known start are left out. The line is in both the HTML and the text version, and only in weekly reports.

Tests in `test_profile_model.py`, a CHANGELOG line.

**Not run:** Django isn't installed here, so the tests haven't been run; only a syntax check.
