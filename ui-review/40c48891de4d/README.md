# Identity for the owner: the pull request and the overview (githost 40c4889)

*design-sys, 2026-12-10.* Pass 3 with lead's and design-lead's fixes. Pages: pull-branch (a pull request's conversation) and needs-you (the overview, at `/`), light and dark at 1440 and 390. `compare/` = main 7a149eb | this (1440 at 50%). The full reasoning, including the stance, is in [identity.md](../../projects/design/notebooks/identity.md). The earlier pass, with all five pages, is [../ee231cd94f45](../ee231cd94f45/README.md).

## The pull request
- The title area leads with the state and one fact: **"Open · 1 approval required to merge"**. It is said once, there. The merge box is titled by its job ("Merge"). Its body adds only what's new: "main is protected; approvals at <head> from writers count" and "No conflicts with main". A pending approval gets a neutral mark; amber is kept for the work's own state, such as a failing check.
- Comments sit on the page, with no cards.
- **Your call on <head>:** three equal choices, each described by what it does. Approve: "Approve this head for merging." Send feedback: "Send builder-7 a change or a question." Let builder-7 decide: "Hand this decision to builder-7, or to <name>." None is preselected and none is styled as primary. The button reads "Choose above" until a choice is made, then names it ("Approve", "Send feedback", "Let builder-7 decide") and only then takes the accent fill.
- **Not wired:** "Let … decide" is a sketch laid out to platform's Decision API (approve / feedback / delegate, the asker first, take back). Submitting it does nothing yet.

## The overview
- Renamed from "Needs you"; the route `/` is unchanged. Its subtitle reads: "Your agents' work across repositories: what's ready for your judgment, and what's in motion."
- One table on one grid: title (takes the room) · agent (12rem, truncated) · detail · updated · action. Groups: Ready to merge, Ready for review (none in the seed), In motion. Actions are named by effect, and rows in motion carry no generic button.

## Heights at 390 (px)
| page | main | this |
|---|---|---|
| overview | 2025 | 1782 (−12%) |
| pull request | 3368 | 3276 (−3%) |
