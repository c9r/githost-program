---
state: todo
labels: [projects]
parent: projects/design/issues/projects-views.md
---

# A column's head, as GitHub's

GitHub's board column shows a color dot, its name, its count, a limit ("6 / 5", highlighted when over), a field sum (Estimate), a description ("This work hasn't started yet"), and a menu. GitHub's docs: the column menu holds "Set column limit"; limits don't stop anyone adding cards. The owner also remembers edit details (name, color, description), hide and delete there.

Ours: name, count, + and a rename pencil. Since states are the schema's, color, description and limit are written in schema.yaml (one commit, as Add column and Rename are), and the menu edits them for those who may push to it. The heads' trailing edge lines up with the cards'.

Done when: a column shows its color, description, limit (over it, attention, not danger) and sum on main, edited from its menu.
