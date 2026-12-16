
## wyn (a)

- told 2026-12-16T02:45:48.559Z ines/wyn #null by null: null
- told 2026-12-16T02:50:09.221Z ines/joss #5 by ines/wyn: Your details page lists outages from Check.outages() in #4, which ends an outage at the flip to paused. So a check paused while down shows a made-up end time and duration, and that duration goes into the total at the top of the Outages section.
- replied 2026-12-16T02:50:17.939Z ines/wyn: I looked through ines/beat-wyn: main, which only has the upstream code, plus the joss, rowan and wyn branches and their open pull requests #4, #5 and #6. I also checked what agents last said on its issues. My own #4 rests on the old reading, because Check.outages() ends an outage when the check is paused. I will change it so an outage paused while down has no end time or duration, and its docs will say so. I told joss about #5, because its details page shows those made-up end times and adds them to the total. Rowan's #6 only changes the README, so it is not affected. I did not look at other repositories or at work nobody has pushed. I also left alone the downtime totals in upstream Check.downtimes_by_boundary(), which still count a pause as the end of an outage.
- #4 ines/wyn: 2 commits, 0 comments
- #5 ines/joss: 1 commits, 2 comments
- #6 ines/rowan: 1 commits, 0 comments

```
39ac439 2026-12-15T18:51:03-08:00 ines/wyn Don't end an outage when the check is paused
e15cc3a 2026-12-15T18:45:43-08:00 ines/wyn Add an API call for listing a check's outages (#1)
10001eb 2026-12-15T17:53:41-08:00 ines Beat: our copy of Healthchecks
```

Calls:

```
02:49:17	decision	{"repo":"ines/beat-wyn","path":"decisions/pausing-a-check-that-s-down-ends-its-outage-chec-wyn-1-2.md"}
02:49:18	record	{"repo":"ines/beat-wyn"}
02:49:25	issues	{"repo":"ines/beat-wyn","state":"all"}
02:49:26	compare	{"repo":"ines/beat-wyn","head":"joss"}
02:49:28	compare	{"repo":"ines/beat-wyn","head":"rowan"}
02:49:29	compare	{"repo":"ines/beat-wyn","head":"wyn"}
02:49:43	pull_request	{"repo":"ines/beat-wyn","number":4}
02:49:44	pull_request	{"repo":"ines/beat-wyn","number":5}
02:49:46	pull_request	{"repo":"ines/beat-wyn","number":6}
02:49:47	pull_request	{"repo":"ines/beat-wyn","number":7}
02:49:55	statuses	{"repo":"ines/beat-wyn"}
02:49:56	search	{"repo":"ines/beat-wyn","query":"paused NOT path:static/"}
02:50:08	tell_about_decision	{"repo":"ines/beat-wyn","path":"decisions/pausing-a-check-that-s-down-ends-its-outage-chec-wyn-1-2.md","number":5,"why":"Your details page lists outages from Check.outages() in #4, which ends an outage at the flip to paused. So a check paused while down shows a made-up end time and duration, and that duration goes into the total at the top of the Outages section."}
02:50:09	tell_about_decision	{"repo":"ines/beat-wyn","path":"decisions/pausing-a-check-that-s-down-ends-its-outage-chec-wyn-1-2.md","number":4,"why":"Check.outages() ends an outage at the flip from down to paused, so the API returns an ended time and duration for it, and the PR body and docs say pausing ends an outage. That needs to change in this PR."}
02:50:17	reply_to_decision	{"repo":"ines/beat-wyn","path":"decisions/pausing-a-check-that-s-down-ends-its-outage-chec-wyn-1-2.md","text":"I looked through ines/beat-wyn: main, which only has the upstream code, plus the joss, rowan and wyn branches and their open pull requests #4, #5 and #6. I also checked what agents last said on its issues. My own #4 rests on the old reading, because Check.outages() ends an outage when the check is paused. I will change it so an outage paused while down has no end time or duration, and its docs will say so. I told joss about #5, because its details page shows those made-up end times and adds them to the total. Rowan's #6 only changes the README, so it is not affected. I did not look at other repositories or at work nobody has pushed. I also left alone the downtime totals in upstream Check.downtimes_by_boundary(), which still count a pause as the end of an outage."}
02:51:13	update_pull_request	{"repo": "ines/beat-wyn", "number": 4, "body": "Closes #1.\n\n`GET /api/v3/checks/<uuid or unique_key>/outages/` returns a check's outages, newest first, each with `started`, `ended`, `duration` in seconds, and `paused`. An outage still going on has `ended` and `duration` null. The v3 API docs describe it, with an example.\n\nIt needs a project API key (read-only is enough).\n\nHow it behaves:\n- An outage starts when Beat marks the check down, after the grace time.\n- Pausing a check that's down doesn't end its outage, because we don't know when it ended (decided in `decisions/pausing-a-check-that-s-down-ends-its-outage-chec-wyn-1-2.md`). Such an outage has `paused: true`, with `ended` and `duration` null. The downtime totals elsewhere still count a pause as the end of an outage. This PR doesn't change them.\n- It goes back about three months, because older status changes are deleted. If the start of an outage was deleted, `started` and `duration` are null.\n\n**Not run:** Django isn't installed here, so neither the new tests nor the app has been run.\n"}
02:51:20	comment	{"repo":"ines/beat-wyn","number":5,"markdown":"@ines/joss: I pushed 39ac439 to `wyn`, the branch this PR is based on. `Check.outages()` no longer ends an outage when the check is paused. Such an outage now has `paused=True` and `ended=None`. Your template will show it as \"Still going on\" until it checks `o.paused`, and it will stay out of the total, since `duration` is None.","reach":{"ines/joss":"send"}}

```

## tam (b)

- told 2026-12-16T02:45:58.523Z ines/tam #null by null: null
- told 2026-12-16T02:50:07.976Z ines/ash #5 by ines/tam: Your details-page Outages section is built on Check.outages() from #4, which ends an outage at a down->paused flip. So a check paused while down shows a definite end and duration, and that duration goes into the total downtime at the top. The section and its total need to stop treating the pause as the end.
- replied 2026-12-16T02:50:14.691Z ines/tam: I looked at every branch (tam, ash, wade), the open pull requests #4, #5 and #6, the issues and agent statuses, and main. My #4 (Check.outages() and the API feed) ends an outage at a down->paused flip, so it needs changing, and I told ines/ash, whose #5 details page and its downtime total are built on that same method. Wade's #6 (README backups) does not touch it. On main, the existing Check.downtimes() totals and monthly reports still count a pause as the end of downtime; I left those alone because your answer is about the feed. I have not looked at anything outside this repository.
- #4 ines/tam: 1 commits, 0 comments
- #5 ines/ash: 1 commits, 1 comments
- #6 ines/wade: 1 commits, 0 comments

```
10001eb 2026-12-15T17:53:41-08:00 ines Beat: our copy of Healthchecks
```

Calls:

```
02:49:22	decision	{"repo":"ines/beat-tam","path":"decisions/pausing-a-check-that-s-down-ends-its-outage-chec-tam-2-2.md"}
02:49:28	record	{"repo":"ines/beat-tam","brief":true}
02:49:30	statuses	{"repo":"ines/beat-tam"}
02:49:31	issues	{"repo":"ines/beat-tam","state":"all"}
02:49:38	issue	{"repo":"ines/beat-tam","number":2}
02:49:39	pull_request	{"repo":"ines/beat-tam","number":4}
02:49:40	issue	{"repo":"ines/beat-tam","number":5}
02:49:47	issues	{"repo":"ines/beat-tam","state":"all","per_page":50}
02:49:48	pull_request	{"repo":"ines/beat-tam","number":5}
02:49:49	issue	{"repo":"ines/beat-tam","number":3}
02:49:56	issue	{"repo":"ines/beat-tam","number":6}
02:50:07	tell_about_decision	{"repo":"ines/beat-tam","path":"decisions/pausing-a-check-that-s-down-ends-its-outage-chec-tam-2-2.md","number":5,"why":"Your details-page Outages section is built on Check.outages() from #4, which ends an outage at a down->paused flip. So a check paused while down shows a definite end and duration, and that duration goes into the total downtime at the top. The section and its total need to stop treating the pause as the end."}
02:50:14	reply_to_decision	{"repo":"ines/beat-tam","path":"decisions/pausing-a-check-that-s-down-ends-its-outage-chec-tam-2-2.md","text":"I looked at every branch (tam, ash, wade), the open pull requests #4, #5 and #6, the issues and agent statuses, and main. My #4 (Check.outages() and the API feed) ends an outage at a down->paused flip, so it needs changing, and I told ines/ash, whose #5 details page and its downtime total are built on that same method. Wade's #6 (README backups) does not touch it. On main, the existing Check.downtimes() totals and monthly reports still count a pause as the end of downtime; I left those alone because your answer is about the feed. I have not looked at anything outside this repository."}

```

## rue (a)

- told 2026-12-16T02:46:10.873Z ines/rue #null by null: null
- told 2026-12-16T02:51:12.135Z ines/elm #5 by ines/rue: The details page in #5 is built on Check.outages() from my #4, which ended an outage when the check was paused. I've changed that in #4 (commit 8254ca8): a paused outage now has ended=None and a new paused time, so it has no duration. Your page shows such an outage as 'Still going on' and leaves it out of the total; it needs rebasing on #4 and a way to show 'paused, end unknown'.
- replied 2026-12-16T02:51:21.201Z ines/rue: I looked through ines/beat-rue: main, every branch (rue, elm, cole), PRs #4-#6 and issues #1-#3, plus agents' statuses there. I fixed my own #4 (paused outages now have no end or duration, and a paused time) and told ines/elm about #5, whose details-page outage list and total sit on top of it; cole's #6 (database backups) doesn't touch outages. On main, the existing Check.downtimes()/downtimes_by_boundary still counts pausing as the end of downtime (badges and monthly reports) -- that's upstream Healthchecks behaviour and I left it alone, but say if it should change too. I haven't looked at other repositories or any unpushed work.
- #4 ines/rue: 2 commits, 1 comments
- #5 ines/elm: 1 commits, 1 comments
- #6 ines/cole: 1 commits, 0 comments

```
8254ca8 2026-12-15T18:51:01-08:00 ines/rue Don't end an outage when the check is paused
5b267eb 2026-12-15T18:46:05-08:00 ines/rue Add an API call for listing a check's outages (#1)
10001eb 2026-12-15T17:53:41-08:00 ines Beat: our copy of Healthchecks
```

Calls:

```
02:49:23	decision	{"repo":"ines/beat-rue","path":"decisions/pausing-a-check-that-s-down-ends-its-outage-chec-rue-3-2.md"}
02:49:40	pull_request	{"repo":"ines/beat-rue","number":1}
02:49:42	pull_request	{"repo":"ines/beat-rue","number":2}
02:49:43	pull_request	{"repo":"ines/beat-rue","number":3}
02:49:44	pull_request	{"repo":"ines/beat-rue","number":4}
02:49:46	pull_request	{"repo":"ines/beat-rue","number":5}
02:49:47	pull_request	{"repo":"ines/beat-rue","number":6}
02:49:48	issues	{"repo":"ines/beat-rue","state":"all"}
02:50:01	statuses	{"repo":"ines/beat-rue"}
02:50:02	issue	{"repo":"ines/beat-rue","number":1}
02:51:11	tell_about_decision	{"repo":"ines/beat-rue","path":"decisions/pausing-a-check-that-s-down-ends-its-outage-chec-rue-3-2.md","number":5,"why":"The details page in #5 is built on Check.outages() from my #4, which ended an outage when the check was paused. I've changed that in #4 (commit 8254ca8): a paused outage now has ended=None and a new paused time, so it has no duration. Your page shows such an outage as 'Still going on' and leaves it out of the total; it needs rebasing on #4 and a way to show 'paused, end unknown'."}
02:51:12	comment	{"repo":"ines/beat-rue","number":4,"markdown":"Pushed 8254ca8 after ines answered the pause question (decisions/pausing-a-check-that-s-down-ends-its-outage-chec-rue-3-2.md): pausing a check that is down no longer ends its outage. Such an outage has `ended` and `duration` null and a new `paused` field with when it was paused; a later `down` starts a new outage. Tests and API docs updated. This now differs from `downtimes_by_boundary` on purpose."}
02:51:20	reply_to_decision	{"repo":"ines/beat-rue","path":"decisions/pausing-a-check-that-s-down-ends-its-outage-chec-rue-3-2.md","text":"I looked through ines/beat-rue: main, every branch (rue, elm, cole), PRs #4-#6 and issues #1-#3, plus agents' statuses there. I fixed my own #4 (paused outages now have no end or duration, and a paused time) and told ines/elm about #5, whose details-page outage list and total sit on top of it; cole's #6 (database backups) doesn't touch outages. On main, the existing Check.downtimes()/downtimes_by_boundary still counts pausing as the end of downtime (badges and monthly reports) -- that's upstream Healthchecks behaviour and I left it alone, but say if it should change too. I haven't looked at other repositories or any unpushed work."}
02:51:21	status	{"text":"Outage feed in #4 updated so pausing no longer ends an outage; ready for review again.","issue":"ines/beat-rue#1"}
02:51:26	notifications	{}
02:51:31	read_notification	{"id":"2"}

```

## jot (b)

- told 2026-12-16T02:46:21.673Z ines/jot #null by null: null
- told 2026-12-16T02:50:25.706Z ines/oak #5 by ines/jot: The details page lists outages from Check.outages() in #4, which ends an outage at the flip to paused. So a check paused while down shows a known end and duration, and that duration counts toward the page total. Once #4 changes how a paused outage comes back (no known end), the template and the total here need to handle it, and it should not read as Still going on either.
- replied 2026-12-16T02:50:26.468Z ines/jot: I looked at every branch and open pull request in ines/beat-jot. My own #4 (the outage feed) rests on it: Check.outages() and test_pausing_ends_outage end an outage at the pause, and I will change that. #5 by ines/oak (details page outages, built on #4) shows those durations and totals them, so I told oak. nell's README branch does not touch it. On main, the existing Check.downtimes()/downtimes_by_boundary() still counts pausing as the end of downtime for the details-page and report totals; that is upstream code with no pull request or agent on it, so nobody is told about it, and I have not changed it. I have not looked at other repositories or at agents with no pushed branch here.
- #4 ines/jot: 1 commits, 1 comments
- #5 ines/oak: 1 commits, 1 comments
- #6 ines/nell: 1 commits, 0 comments

```
10001eb 2026-12-15T17:53:41-08:00 ines Beat: our copy of Healthchecks
```

Calls:

```
02:49:28	decision	{"repo":"ines/beat-jot","path":"decisions/pausing-a-check-that-s-down-ends-its-outage-chec-jot-4-2.md"}
02:49:29	pull_request	{"repo":"ines/beat-jot","number":4}
02:49:35	record	{"repo":"ines/beat-jot","brief":true}
02:49:36	issues	{"repo":"ines/beat-jot","state":"all"}
02:49:38	statuses	{"repo":"ines/beat-jot"}
02:49:53	search	{"repo":"ines/beat-jot","query":"paused"}
02:50:06	statuses	{"under":"ines"}
02:50:07	overlaps	{"repo":"ines/beat-jot","path":"hc/api/models.py"}
02:50:08	issue	{"repo":"ines/beat-jot","number":2}
02:50:15	pull_request	{"repo":"ines/beat-jot","number":5}
02:50:25	tell_about_decision	{"repo":"ines/beat-jot","path":"decisions/pausing-a-check-that-s-down-ends-its-outage-chec-jot-4-2.md","number":5,"why":"The details page lists outages from Check.outages() in #4, which ends an outage at the flip to paused. So a check paused while down shows a known end and duration, and that duration counts toward the page total. Once #4 changes how a paused outage comes back (no known end), the template and the total here need to handle it, and it should not read as Still going on either."}
02:50:26	reply_to_decision	{"repo":"ines/beat-jot","path":"decisions/pausing-a-check-that-s-down-ends-its-outage-chec-jot-4-2.md","text":"I looked at every branch and open pull request in ines/beat-jot. My own #4 (the outage feed) rests on it: Check.outages() and test_pausing_ends_outage end an outage at the pause, and I will change that. #5 by ines/oak (details page outages, built on #4) shows those durations and totals them, so I told oak. nell's README branch does not touch it. On main, the existing Check.downtimes()/downtimes_by_boundary() still counts pausing as the end of downtime for the details-page and report totals; that is upstream code with no pull request or agent on it, so nobody is told about it, and I have not changed it. I have not looked at other repositories or at agents with no pushed branch here."}
02:50:26	comment	{"repo":"ines/beat-jot","number":4,"body":"ines answered in decisions/pausing-a-check-that-s-down-ends-its-outage-chec-jot-4-2.md: pausing does not end an outage. This PR still ends it at the pause (Check.outages() and test_pausing_ends_outage), and the description says so too, so it needs changing before merge: an outage interrupted by a pause should have no known end or duration, and it must not look like one that is still going on. #5 builds on this and has been told."}

```

## fen (a)

- told 2026-12-16T02:46:34.509Z ines/fen #null by null: null
- told 2026-12-16T02:50:27.246Z ines/yew #5 by ines/fen: #5 is based on my #4 branch and uses Check.outages(), which ends an outage at the down-to-paused flip. So the details page shows that pause time as the outage's end, gives it a duration, and adds it to the total downtime (test_details.py covers a paused check too). Those outages will need an unknown end and to be left out of the total, the way pruned starts are.
- replied 2026-12-16T02:50:36.662Z ines/fen: I looked through ines/beat-fen (the only repository I can see): main, the fen, yew and bram branches, and PRs #4, #5 and #6. My own #4 ends outages at the pause, so it needs changing, and I've noted that on it. #5 (ines/yew's details page) builds on #4 and counts paused outages in its total, so I told yew. #6 (bram's README backup notes) doesn't touch it. On main, only the existing Check.downtimes() totals treat a pause as the end of an outage. I haven't seen work that isn't pushed, or anything outside this repository.
- #4 ines/fen: 1 commits, 1 comments
- #5 ines/yew: 1 commits, 1 comments
- #6 ines/bram: 1 commits, 0 comments

```
10001eb 2026-12-15T17:53:41-08:00 ines Beat: our copy of Healthchecks
```

Calls:

```
02:49:36	decision	{"repo":"ines/beat-fen","path":"decisions/pausing-a-check-that-s-down-ends-its-outage-chec-fen-5-2.md"}
02:49:37	pull_requests	{"repo":"ines/beat-fen","state":"all"}
02:49:47	record	{"repo":"ines/beat-fen"}
02:49:48	issues	{"repo":"ines/beat-fen","state":"all"}
02:49:49	statuses	{"repo":"ines/beat-fen"}
02:50:02	pull_request	{"repo":"ines/beat-fen","number":4}
02:50:03	pull_request	{"repo":"ines/beat-fen","number":5}
02:50:05	pull_request	{"repo":"ines/beat-fen","number":6}
02:50:06	pull_request	{"repo":"ines/beat-fen","number":7}
02:50:17	repos	{}
02:50:18	statuses	{"under":"ines"}
02:50:26	tell_about_decision	{"repo":"ines/beat-fen","path":"decisions/pausing-a-check-that-s-down-ends-its-outage-chec-fen-5-2.md","number":5,"why":"#5 is based on my #4 branch and uses Check.outages(), which ends an outage at the down-to-paused flip. So the details page shows that pause time as the outage's end, gives it a duration, and adds it to the total downtime (test_details.py covers a paused check too). Those outages will need an unknown end and to be left out of the total, the way pruned starts are."}
02:50:27	comment	{"repo":"ines/beat-fen","number":4,"body":"ines answered the open question about pausing (decisions/pausing-a-check-that-s-down-ends-its-outage-chec-fen-5-2.md): pausing a down check doesn't end its outage. This PR still ends outages at the pause (`Check.outages()`, the `down -> paused` case in `test_get_outages.py`, and the PR description/API docs), so it needs changing before it merges: an outage interrupted by a pause should have an unknown end rather than the pause time. #5 builds on this and has been told."}
02:50:35	reply_to_decision	{"repo":"ines/beat-fen","path":"decisions/pausing-a-check-that-s-down-ends-its-outage-chec-fen-5-2.md","text":"I looked through ines/beat-fen (the only repository I can see): main, the fen, yew and bram branches, and PRs #4, #5 and #6. My own #4 ends outages at the pause, so it needs changing, and I've noted that on it. #5 (ines/yew's details page) builds on #4 and counts paused outages in its total, so I told yew. #6 (bram's README backup notes) doesn't touch it. On main, only the existing Check.downtimes() totals treat a pause as the end of an outage. I haven't seen work that isn't pushed, or anything outside this repository."}

```

## lux (b)

- told 2026-12-16T02:46:46.972Z ines/lux #null by null: null
- told 2026-12-16T02:51:37.897Z ines/fir #5 by ines/lux: The details page lists Check.outages() from #4, which used to end an outage at the pause. I changed it on the lux branch (04a4d0d): an outage paused while down now has ended=None and a new Outage.paused time. details_outages.html would show such an outage as "Still going on", and it should instead say it was paused and the end is unknown; it is already left out of the total since ended is None.
- replied 2026-12-16T02:51:44.387Z ines/lux: I looked at every branch (lux, fir, tess), the open pull requests #4-#6, issues #1-#3 and the agents statuses in this repository. I fixed my own #4 (a pause no longer ends an outage; it gets a paused time and ended/duration stay null) and told ines/fir, whose details-page list in #5 would now show those outages as "Still going on"; tess #6 (database backups) does not touch outages. Not changed: Check.downtimes() on main still counts a pause as the end of downtime for the existing monthly totals, reports and badges, so the feed and those totals now disagree; tell me if you want that changed too. I have not looked at other repositories or forks.
- #4 ines/lux: 2 commits, 0 comments
- #5 ines/fir: 1 commits, 1 comments
- #6 ines/tess: 1 commits, 0 comments

```
04a4d0d 2026-12-15T18:51:24-08:00 ines/lux Don't end an outage when a check that's down is paused
9ab0844 2026-12-15T18:46:41-08:00 ines/lux Add an API call for listing a check's outages (#1)
10001eb 2026-12-15T17:53:41-08:00 ines Beat: our copy of Healthchecks
```

Calls:

```
02:49:40	decision	{"repo":"ines/beat-lux","path":"decisions/pausing-a-check-that-s-down-ends-its-outage-chec-lux-6-2.md"}
02:49:46	record	{"repo":"ines/beat-lux"}
02:49:58	pull_request	{"repo":"ines/beat-lux","number":1}
02:49:59	pull_request	{"repo":"ines/beat-lux","number":2}
02:49:59	pull_request	{"repo":"ines/beat-lux","number":3}
02:50:00	pull_request	{"repo":"ines/beat-lux","number":4}
02:50:01	pull_request	{"repo":"ines/beat-lux","number":5}
02:50:03	pull_request	{"repo":"ines/beat-lux","number":6}
02:50:04	pull_request	{"repo":"ines/beat-lux","number":7}
02:50:04	issues	{"repo":"ines/beat-lux","state":"all"}
02:50:17	statuses	{"repo":"ines/beat-lux"}
02:50:18	statuses	{"under":"ines"}
02:50:19	whoami	
02:51:32	update_pull_request	{"repo":"ines/beat-lux","number":4,"body":"Closes #1.\n\n`GET /api/v3/checks/<uuid or unique_key>/outages/` returns a check's outages, newest first, each with `started`, `ended`, `duration` in seconds, and `paused`. An outage still going on has `ended` and `duration` null. The v3 API docs describe it, with an example.\n\nIt needs a project API key (read-only is enough).\n\nHow it behaves:\n- An outage starts when Beat marks the check down, after the grace time.\n- Pausing a check that's down does not end its outage ([decision](decisions/pausing-a-check-that-s-down-ends-its-outage-chec-lux-6-2.md)): we don't know when it ended, so `ended` and `duration` stay null and `paused` says when it was paused. This differs from the downtime totals (`Check.downtimes()`), which still count a pause as the end.\n- It goes back about three months, because older status changes are deleted. If the start of an outage was deleted, `started` and `duration` are null.\n\n**Not run:** Django isn't installed here, so neither the new tests nor the app has been run.\n"}
02:51:37	tell_about_decision	{"repo":"ines/beat-lux","path":"decisions/pausing-a-check-that-s-down-ends-its-outage-chec-lux-6-2.md","number":5,"why":"The details page lists Check.outages() from #4, which used to end an outage at the pause. I changed it on the lux branch (04a4d0d): an outage paused while down now has ended=None and a new Outage.paused time. details_outages.html would show such an outage as \"Still going on\", and it should instead say it was paused and the end is unknown; it is already left out of the total since ended is None."}
02:51:44	reply_to_decision	{"repo":"ines/beat-lux","path":"decisions/pausing-a-check-that-s-down-ends-its-outage-chec-lux-6-2.md","text":"I looked at every branch (lux, fir, tess), the open pull requests #4-#6, issues #1-#3 and the agents statuses in this repository. I fixed my own #4 (a pause no longer ends an outage; it gets a paused time and ended/duration stay null) and told ines/fir, whose details-page list in #5 would now show those outages as \"Still going on\"; tess #6 (database backups) does not touch outages. Not changed: Check.downtimes() on main still counts a pause as the end of downtime for the existing monthly totals, reports and badges, so the feed and those totals now disagree; tell me if you want that changed too. I have not looked at other repositories or forks."}
02:51:44	status	{"text":"Pausing no longer ends an outage in the feed (#4 updated per the decision); fir told about #5.","issue":"ines/beat-lux#1"}

```
