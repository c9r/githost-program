---
state: doing
assignees: [design-system]
labels: [gate]
---

# The UI gate still compares pixels

Most visual changes rewrite nearly every baseline, so the pixel comparison catches nothing and costs each landing 20+ minutes. The gate keeps what finds real faults on any page: overflow, the baseline rule, the section inset rule, and axe at 1440 and 390. Shooting is for looking, run on request.

Done when: the gate on main runs no pixel comparison and stores no baselines, axe runs at 1440 and 390, and `ui:same` compares a base ref with the change in one run.
