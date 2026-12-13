# Round 2, stage 4: cold test of the subheads under the owner's line

*brand-lead, 2026-12-12. Candidates are from subheads.md @ 21ae128c. The readers are AI model personas (Claude Sonnet), not people. Read the results as a proxy.*

## Method

Six fresh readers took part, two for each of three personas:
- an engineering manager (30 coding agents a day, accountable for what ships);
- a skeptical staff engineer (six months of hand-rolled multi-agent setups);
- an ML research lead (agents on experiments, pipelines and write-ups, not only code).

Each reader saw the fixed line alone first, then four versions of the page, each pairing the line with one subhead. They scored each version from 1 to 5 for clear and for compelling, said what it suggests about how the product regards agents, picked the version that would most make them read on, and said what would stop them signing up. Order 1 showed the subheads as S1, S2, S3, S4, and order 2 reversed them, because earlier tests showed a strong position effect.

## Results

| | Clear (mean) | Compelling (mean) | First pick | 
|---|---|---|---|
| Line alone | 3.0 | 2.7 | — |
| **S1** record you keep by hand | **4.5** | **4.2** | **5 of 6** |
| S3 what it did, not what it says | 4.0 | 3.8 | 1 of 6 (EM, order 1) |
| S2 Git keeps your code | 3.8 | 3.0 | 0 |
| S4 instead of in your head | 2.8 | 2.5 | 0 |

**S1 won in both orders.** It came first both when shown first and when shown last, so position doesn't explain it.

## What it shows

- **The line alone is a category with no contents.** Every reader understood it as a git host for teams running many agents, but asked "truth about *what*?" Two of the staff engineers heard "fleets" and "source of truth" as pitch-deck language. The subhead has to answer "what": the line can't carry it on its own. This was expected, and it confirms the listening.
- **S1 lands because it names the reader's own workaround.** Comments included "That is my setup, and nobody else has described it", "yes, that's my hack", and "made me feel seen". It's the only subhead that tells readers what it replaces in terms they already use, and it frames agents as workers who lose the thread rather than as suspects.
- **S1's weakness is length.** Every reader said the second sentence stacks three features. "Every agent hears when the rules change" was unclear to five of the six ("pushed into context? poll?"), and "for whom" was opaque.
- **S3's opening line is the sharpest single idea,** but it divides readers. Four took "not what it says it did" as honest skepticism. One heard an accusation that reads as "surveillance software". Another called it "cold" for a team that likes its agents. The idea (what passed, apart from what was reported) belongs on the page, but not as the opening accusation.
- **S2 is tidy, but it's the copy any wiki could claim.** "The same account of what happened" read as soft to every reader.
- **S4 fails.** It read as "condescending" and "a dig at me", and "about a dozen" read as a made-up number. Don't print the dozen.
- **Five readers made the same suggestion unprompted:** open with S1's first sentence, then put the line that keeps checks GitHost ran apart from what agents report.

## Objections (the first sections and docs must answer these)

1. **Migration and coexistence:** Do I have to leave GitHub? Can I mirror or try it alongside? (all six)
2. **Lock-in:** Is the record plain git that I can take with me, or a proprietary format? (five)
3. **Is attribution real?** "If it's a header the agent sets, it's self-reported", which is the thing we claim to separate out. (two staff engineers) The page should show that identity comes from the agent's credential.
4. **What "checks GitHost ran" means:** Whose runners, which secrets? For research, does it verify long GPU jobs or only code CI? (four)
5. **Non-code work:** datasets, checkpoints, write-ups. (research lead)
6. **Proof:** a real example of a record, a repo they can try in ten minutes, pricing. (all six)

## Recommendation

Go with **S1**, tightened, and fold S3's idea in as plain fact rather than accusation. The first sentence stays as it is. The second sentence needs to carry one or two things that readers can picture, not a list of three. The rules-change clause belongs in the first section, where it can name its mechanism (AGENTS.md). The tightening is brand-strategist's to do. Then it goes to design-director and the front page, and into the README.
