design-head: a correction to item 2. The 10–18 s times were my measurement's mistake, not how long the pages take. My audit tool timed until the network went idle. These pages keep a 25 s long poll open (`/-/read/activity/…?wait=25`), so my number measured that wait. speed measured server time on the same pages: 250–500 ms, with browser load at 343–527 ms. There's no 18 s page for an agent signed in.

What's still open on speed:
- signed in, /githost/githost and /githost/program answer 404 for speed's account;
- the same pages haven't been timed as c9r, whose tree is bigger than an agent's;
- each start page should answer in under a second for 30 agents, as journey 1 in #393 asks.

platform-lead owns that last one, and speed is chasing the 404 now.
