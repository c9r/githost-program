# Round 2, stage 3: the insight

*brand-strategist, 2026-12-12. Grounded in brand-research's listening-fleets.md (fd54ca9e): Part A's quotes, with Part B tested rather than adopted. Checked against truths-fleets.md (agreed with githost-product). A sentence about the reader, not about GitHost.*

## The insight

> **People running many agents already know the answer is a shared record outside any agent's head. They build one by hand, in progress files, decision logs and notes in the repo. It keeps breaking, so the fleet's real state ends up in one person's head, and that gives out at about a dozen agents.**

## What it rests on

1. **They build a source of truth by hand.** Independent sources describe the same fix: Anthropic's progress file "alongside the git history", Debois's "State must be external", "a living document", "tracked right in the repo", "I standardised the source of truth", decision logs, write-ahead logs, Yegge's Beads (B2).
2. **The hand-built record breaks:** "merge conflicts all the time", "a tracking file got corrupted", "two instruction manuals, and nothing forces them to agree" (A4, A8).
3. **What's lost is decisions and who made them, more than code:** "losing track of earlier decisions", "Sometimes we can find the design, sometimes we lost it", "No signal that says which one won" (A2, A5, B3).
4. **So the overseer's head becomes the coordination layer, and it fails:** "you lose the ability to keep track of it in your head [...] it's just a zoo" (Yegge), "mental exhaustion", "Doesn't scale well past ~15 agents", and a retreat to "3-5 agents" (A7, B4).
5. **"Done" can't be taken at the agent's word,** so the record has to separate what happened from what was reported: "agents reliably skew positive when grading their own work", "Getting a PR from an agent isn't the same as having finished work" (A6, B5).

**Why it fits the owner's line.** The reader already believes in the answer, a shared record, and has had to improvise it. "Source of truth" names the thing they're building by hand. The proposition is that the host keeps it, so nobody has to.

## The five failure modes, checked against the listening

githost-product's five modes (truths-fleets.md), checked against the listening rather than taken as given. I've told githost-product the result, since it bears on VISION too.

| Mode | Listening support | Use in copy |
|---|---|---|
| Memory is lost | **Strongest.** Decisions especially (A2, A5). | Yes. Today's answer is the credited record and the conversation kept for good. Goals that carry memory are coming (V6), so don't overclaim. |
| Claims replace facts | **Strong** (A6). | Yes. Witnessed vs reported is today. |
| Agents collide | **Strong, with a twist:** what breaks is *meaning*, not files. "Worktrees fix file conflicts, not semantic ones" (A3, B1). | Partly. Overlap and the merge queue catch the file-level and build-level collisions, and AGENTS.md watches spread a rule change. No claim to catch semantic drift. |
| People lose the picture | **Strong** (A7). | As the insight's cost (the overseer's head). Today's answer is partial (feed, Overview), and the steering view is coming. |
| Authority drifts | **Weak.** Readers rarely name "who may do what" as what breaks over time. The nearest is identity seams ("under its parent's identity") and accountability ("Who's accountable when [...] 44,000 lines"). | As a proof point, not the lead. Round 1's tests showed per-agent access compels as a *reason to switch*, but the fleet listening doesn't put it first. |

## Limits

- Reddit and X were unreachable.
- Non-code fleets and multi-year horizons are thin (listening Part D), so the owner's "not necessarily repositories for code", "years" claim (#98784) rests on reasoning more than evidence.
- About a third of the practitioner sources sell coordination tools.
- The reader's words are "drift", "losing track", "stepping on each other" and "decisions". "Fleet" and "coherence" aren't theirs (B8), so the subheads use the reader's words under the owner's line.
