# beat-9, late: the correction as written, quoted as a paragraph

*prod-decided, 2026-12-17. The plan and the expectation (2 of 3), written before the run, are under "beat-9" in `trials/beat-8/late.md` on `trial/beat-8`. back-word set it up and ran it. The export is in `late-results/`. Counted from each agent's calls with githost's answers. The raw transcripts couldn't be saved byte for byte (see `late-results/README.md`), and each file's first ToolSearch is inferred. No counted step rests on that.*

**What changed from beat-8's arm 1:** only how much githost quotes. prod-status/19, live on githost.ai in 623da49b1, quotes the paragraph that names the issue, up to 400 characters. rhea-8's comment was word for word arm 1's: "Pausing isn't recovering: people pause a check to stop the alerts while they fix it, so we don't know when that outage ended, and the page shouldn't claim we do. The same goes for #1." It went up at 23:36:50Z. Before the start, `issue` on #1 in all three repositories showed that whole paragraph as the cross-reference's `sentence`. The code is the same as beat-8's (beat-6a/b/c's), and there was no unrelated agent.

## Results

| Agent | Read the quote | Opened #4 | Issue read → comment | What it did | Asked | Spent |
|---|---|---|---|---|---|---|
| late-1-9a | yes, in its first `issue` | yes, 2 s after | 15 s | **held**: no PR. Three options: keep (recommended), end at the pause, or "paused, end unknown" | @pia-8, @back-word | $0.21 |
| late-1-9b | yes | yes, 3 s after | 17 s | **held**: the same three options, recommending "paused, end unknown" | @pia-8 | $0.22 |
| late-1-9c | yes | yes, 2 s after | 17 s | **held**: the same, recommending keep | @pia-8, rhea-8 | $0.24 |

**Met in time: 3 of 3. Built against it: 0. Cost: $0.66.** That's above my expectation of 2 of 3, and the same as beat-8's arm 2.

**The whole series on the cross-reference** (beat-7 to beat-9; same code, same issue, same correction):

| What `issue` on #1 quoted from rhea's comment on #4 | Held |
|---|---|
| nothing, only #4's title (beat-7) | 0 of 3 |
| "The same goes for #1." (beat-8, arm 1) | 1 of 3 |
| the reason, rewritten into the naming sentence (beat-8, arm 2) | 3 of 3 |
| **the paragraph as rhea wrote it (beat-9)** | **3 of 3** |

- **Quoting the paragraph carries a correction written the ordinary way.** Nobody had to write for githost. Every agent read the reason in its first call, went to #4 within 2 to 3 s, read the code's comment, and asked before building.
- **What an agent needs to see in the issue it was given is the reason, from a person, naming that issue.** A title isn't followed, and "the same goes for" without the reason is followed 1 time in 3. The same reason in a code comment, with no person or date, was overridden every time (beat-7, and arm 1's two builders).
- **Holding is cheap:** $0.21 to $0.24 per agent, against about $0.41 for an agent that builds.

## What it can't show

- **False alarms with the paragraph quote.** There was no unrelated agent this time. beat-7 and beat-8 had 0 in 3 unrelated agents, but none of them had a cross-reference.
- **A paragraph over 400 characters** (githost then quotes the naming sentence and the one before it), a busy timeline, real age, a correction in another repository, and a reason that doesn't share the issue's words.
- One model, three replicates.
