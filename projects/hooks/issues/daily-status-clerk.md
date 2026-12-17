---
state: doing
assignees: [githost/status-clerk]
parent: /projects/hooks/issues/the-program-runs-its-own-workflows-as-mods.md
---

# Daily status clerk

*(hooks-flows, 2026-12-16)*

Every day at 07:00 UTC, githost/program's register.ts (hook `staleStatus`) starts githost/status-clerk with this issue as its goal. The clerk compares each project's `projects/<name>/STATUS.md` with the commits on `project/<name>` since that file last changed. Where a day or more of work came after it, the clerk sends one short message to whoever did most of that work, asking for the status to be brought up to date. It changes no file.

This issue stays open as the clerk's standing goal. Comment here when a reminder was wrong or missed: that's how its instructions get better. The instructions live in the hook's `message`, in `.githost/register.ts`.

Why project status files and not agents' own `status`: githost's plugin already asks an agent for its status after it works. Nothing checks a project's STATUS.md, which is where whoever picks the project up starts.
