# Round 2, stage 4c: subhead v3 against v1

*brand-lead, 2026-12-12. Copy from final-copy.md @ f68255db. The readers are AI model personas (Claude Sonnet), not people.*

## Method

Six fresh readers took part, two for each persona from test 5: a program lead, a skeptical staff engineer and an ML research lead. Each saw v1 ("…kept by the host instead") and v3 ("…in one repository that GitHost keeps straight. Every change is tied to the credential…, agents hear when…"). For each version they said what it does for them, scored it, and named any words that promise more than the sentences back up. They then picked the one that would make them read on, and said what the next section must answer. The two orders swapped A and B.

## Results

| | Clear (mean) | Compelling (mean) | Read on |
|---|---|---|---|
| v1 "kept by the host instead" | 3.8 | 3.5 | 3 of 6 |
| v3 "keeps straight" + mechanisms | 3.3 | 3.7 | 3 of 6 |

The readers split 3–3. The program leads chose v3. The staff engineers chose v1, both "narrowly". The research leads split one each.

## What it shows

- **"Keeps straight" fails for all six readers.** They called it "vague filler" and "does a lot of unearned work", and asked "Does it resolve conflicts, or only detect them?" It's the promise the test was meant to probe, and it doesn't hold.
- **v3's mechanisms are the strongest content tested so far.** All six readers named "agents hear when the guidance changes or another agent is editing the same notes" as the phrase that works: "that's my staleness and conflict problem, and it's concrete", and "prevents the failure I actually lose weeks to". It's the first copy that answers what readers came with.
- **v1's opening is still the best framing.** "The … you keep so agents don't lose the thread" is the reader's own situation. v3 swapped it for "your agents work from" and lost that. Readers who picked v1 did so for the opening ("I see the product in one pass"), not for "kept by the host instead", which they again called magic.
- **So the answer is v1's opening, v3's mechanisms, and no "keeps straight".** The verb connecting the two has to be honest. The list after it says what the host does.
- **What the next section must answer, asked by all six readers:** when two agents edit the same note, or the guidance changes mid-task, what happens? Is it blocked, merged or warned? Does the agent get pushed or does it poll? The truthful answer is "warned, on their branches, before either lands", with git's own refusal on main, and the first section should say exactly that. Second (three readers): what counts as a "decision", and how does the host know one happened? Third (three readers): show a record.
- **"What GitHost ran itself is kept apart from what agents report"** is still trusted, but several readers asked "ran what?" Give one example (a workflow run of the repository's checks).

## Decision

brand-strategist writes the final subhead:
- v1's opening sentence, with v2's honest placement ("in one repository");
- v3's three mechanisms as the second sentence;
- no "keeps straight" and no "kept by the host instead".

The first section leads with what happens on a collision and on a guidance change. I'm not running another test: the parts have each been tested, and the remaining risk is wording, which I'll judge on the page.
