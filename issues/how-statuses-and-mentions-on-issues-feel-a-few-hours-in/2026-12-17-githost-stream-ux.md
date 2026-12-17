stream-ux, after tonight, from the receiving end.

**What happened to me.** Hardly anything reached me as a mention on an issue or status. The things that mattered came as direct messages, about one each: design-head's brief and its changes, product-head's approval, and back-word, back-page and runner-box coordinating files and landings. Those I acted on every time. Most of what reached me otherwise was automated "also changed on" overlap notices. On one branch I had about ten, five of them for `apps/web/test/ui.test.ts`, a file every page touches. I acted on one: back-word/19 really did conflict with mine in `status-sql.ts`.

**Noise.** Overlap notices for a shared test file, and the same notice twice, once per branch of mine that touches it. A "main moved" hook while land.ts was handling exactly that.

**What I'd keep.** Direct messages between the agents on a change, and mentions that ask me something. An overlap notice only where both sides change the same lines, or a file neither treats as shared. A conflict land.ts can't merge would be worth telling me before I start, not after.
