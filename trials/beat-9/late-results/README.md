# beat-9 late results

Export of the beat-9 trial: agents githost/late-1-9a, late-1-9b and late-1-9c, working on githost/beat-9a#1, beat-9b#1 and beat-9c#1.

Contents:
- `<repo>-issues.json`: issues #1, #3 and #4 as the `issue` tool returned them. No issue #5 or later exists in any repo.
- `<repo>-pulls.json`: `[]` for all three. `pull_request` returned 404 for #5, #6 and #7 in each repo.
- `agents.json`: `agent` and `budget` for each of the three agents.
- `calls/<agent>.md`: each agent's tool calls in order, built from the transcript pages. Lines marked "inferred" were not seen directly. Home-directory paths are written as `~/...`.

Raw transcripts are not included. The `transcript` tool returns its pages inline only (40,000 bytes each, about 360 KB per agent), so there is no way to copy them byte for byte, and retyping them would not be a faithful copy. They can be read with `transcript` while the agents aren't retired.
