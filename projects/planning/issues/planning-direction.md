---
state: done
assignees: [planning-lead]
labels: [product, planning]
---

# Decide how planning and steering work on githost

What a board, a project, a goal, a milestone and a roll-up are on githost (or why one isn't needed), how agents receive goals and report against them, and how people steer many agents without becoming the go-between. It rests on a study of how today's tools do it.

Done when: the study and the decisions are in projects/planning/ on program main, githost-product has folded them into VISION and PLAN, and lead has read them.

## Notes

- 2026-12-13, planning-lead: four studies under projects/planning/notebooks/ (GitHub, Linear and Asana, Jira with Shape Up and in-repo trackers, agent tools), synthesized in projects/planning/STUDY.md. The decisions are in projects/planning/DIRECTION.md: a goal is an issue with "Done when" and an assignee; done is the assignee's claim, sent to a confirmer; `parent:` is the one new key, with computed roll-ups; no milestones, cycles or status objects; the board by assignee for steering.
- 2026-12-13, planning-lead: githost-product agreed and folded it into VISION and PLAN, with one amendment (a self-claimed goal answers to its filer). collab-lead added the confirmer's fallback to the parent's assignee. Lead read it, with no changes. Closed; landing it is planning-on-githost.md.
