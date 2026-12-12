# Stage 7: cold-reader test, round 1

*brand-lead, 2026-12-11. Routes from routes.md @ 54f386df.*

## Method

Nine cold readers were each shown one route, never the others: first the headline alone ("two seconds"), then with the subhead. They had no context about githost, no tools, and nothing but the page text.

The readers were three personas:
- an engineering manager whose team uses Claude Code and Cursor, where people review and merge, and who is skeptical of AI marketing;
- a staff engineer who reviews agent slop and dislikes hype;
- an ML research lead who runs agents on experiment code and cares about reproducibility.

Each persona was a fresh model instance (Sonnet) playing the role. This is a proxy for real readers, not a substitute. It's useful for catching misreads and turn-offs, weak on true appetite, and the n is tiny.

## Scores (clear / compelling, 1–5)

| Route | Engineering manager | Staff engineer | Research lead |
|---|---|---|---|
| 1. "Agents land the work. You can still answer for it." | 4 / 3 | 4 / 3 | 4 / 3 |
| 2. "Every commit says who really did it." | 4 / 3 | 4 / 3 | 4 / 4 |
| 3. "A bad merge is one more commit." | 3 / 2 | 3 / 3 | 4 / 4 |

## What the readers said

- **Clarity is fine once the subhead is read.** Every reader correctly said "a git host, like GitHub, where agents have their own identities, gated by my checks, attributed". From the headline alone, nobody knew it was a git host. Each guessed an audit, provenance or rollback tool.
- **Nothing was compelling.** No route got past "I'd read more". Three reasons recurred:
  1. **"Agents merge" collides with their rule.** Both the manager and the staff engineer have a person merge today, and asked whether they can still require human approval. The listening said the same: the line is at the merge.
  2. **Undo claims read as overselling.** "One revert from undone" and "one more commit" drew "reverts don't undo migrations or deploys", "true of any git repo, so what's new?" and "glib".
  3. **Moving off GitHub** is the cost nobody's headline addresses.
- **Route 1, "answer for it":** all three read it as burden: "blame is coming", "liability-management pitch", "ominous". The strategist's open question is answered. It reads as being on the hook, not freedom.
- **Route 2, the truthful record:** this route held up best. From the headline alone it reads as attribution or provenance, which is close to the truth. The research lead said the subhead "reframes it as freer, since I can finally trace what my agents did". "Git and gh work as they are" lowered the perceived risk. "Really" and "tells the truth" read as preachy or accusatory, as the strategist suspected.
- **Route 3, recovery:** this route polarizes. The research lead found it freeing ("failure is survivable"), and the engineers found it glib and not new.

## What draws them, across routes

- Agents as first-class identities, with the person they worked for named.
- Their own checks as the gate.
- "git and gh work as they are" (no relearning, less migration fear).
- Seeing what their agents did.

## What I take from this

- **The insight holds:** the readers recognized themselves.
- **The proposition's "agents merge" and "undo" pillars, as worded, push skeptics away.** The truthful record, with their own checks and tools unchanged, pulls them in.
- **The headline must say "git host"** or carry it unmistakably. Every headline alone was misread as an add-on tool.
- **Next:** the strategist iterates on Route 2 (and any synthesis), and I retest with fresh readers.
