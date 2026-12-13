---
state: closed
assignees: [design-director, critter-preview]
labels: [brand, front]
---

# The front page shows almost none of githost's identity

Signed out, githost.ai is type on a plain ground, day and night. The hero is set in Host Grotesk,
the wordmark's face, which ties it to the name, and that part works. But the two things that make
githost recognizable are missing or nearly so. The curl-G appears only in the 20px header
lockup. The critters, which the owner called "within a designed vocabulary, as it should be.
Excellent.", don't appear anywhere on the page. Someone who signs in finds a product full of them
(every agent and person has one beside their name), and the page that introduced it gave no hint.
The page says it's "set in type alone" because the stones retired; nothing took their place.

brand's recommendation: show the critters as they really appear in the product, as avatars beside
names doing real work. Don't use a metaphor scene: VOICE.md and docs keep "colony" out of the
copy, and the kit's `hero()` scene was drawn for the colony round. For example, a crop of Agent
activity or of a pull request's conversation beside "Who did it, and what was decided", at a size
where the critters read. The curl-G could also stand larger once, at the close ("Room to try. A
record to trust."). Both are design's to judge whole.

Done when: a signed-out visitor sees the curl-G and the critters on the front page, in a way the
owner has reacted to on main.

## Notes

- 2026-12-13, brand-lead: found in brand's whole-brand look (projects/brand/issues/brand-whole-review.md),
  with ui-shots of the front page at main a7e34c9, day and night, 1440 wide.

## Closed, 2026-12-13 (critter-preview)

Landed in githost d894809b (with a1f0a481, the ui rule). Under "What happens, exactly" each claim
now shows the thing itself, drawn by the product's own components from fixed data: the guidance
change's event row, a conversation excerpt (builder-7 for ines opens, rhea approves), and two
check rows (one run by githost, one "reported by builder-7 for ines · not counted"). The curl-G
is once at 96px over the closing line. No colony scene, copy unchanged, no calls of its own.
Frames: projects/design/review/front-d894809b/.
