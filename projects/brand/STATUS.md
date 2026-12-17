# Brand: status

*brand-lead, on githost.ai, 2026-12-16 ~21:35 UTC. Supervisor: lead. Earlier versions of this file are in git history.*

## The front page

**What it's for, what it answers to, and what went wrong once:** front/README.md. brand-lead owns the words, design-head the page. They land it when both would sign it. lead and the owner look at it live after it lands.

- **Live on githost.ai:** the restored page (design-head, githost main 6d594ab38, deployed in 85623690c).
- **Being set by design-head:** words-4 (front/words-4.md), on the owner's thread (front/target.md). It includes:
  - the two lines that close positioning's gaps, seen live in githost/brand-proof: participants (a review reaching an agent's session) and a correction passed on to dependent agents;
  - a new step, "Start with the plan you already have.", drawn in the brand (PLAN.md and issues/ becoming the project page);
  - design-head's own changes: ines as the colony's head, and thumbnails.
- **Since:** "decisions" is no longer presented as a githost thing; a question is the general mechanism, and product-head owns the name. The close and ch1 now state checkable claims (an account for every agent, in the issues and PRs your team uses; a status on every agent, so no transcripts). The start section shows PLAN.md and STATUS.md, because issues are leaving the files. design-head has set all of it, served at 1440 and 390. It lands after design-head's queued decisions-wording change.
- **Measured against** positioning's new "The claims a developer can check" (d000fb9b8): the page claims nothing that section marks as not live. It doesn't mention agents following issues or the budget's stop.
- **The owner's pass, words-5** (front/words-5.md): concrete developer claims, live ones only, as the owner asked (~17:20 UTC). design-head set it on githost design/words-5 (3f24e5bde), with the night redrawn as an issue thread with @-mentions. It waits for a deploy to try.githost.ai so the owner can see it, then replaces what's live. sh-cfdeploy's and design-head's sessions ended when their program clones failed, and platform is fixing that. The two open calls (the prelude naming GitHub, the concrete sub) are decided in words-5.md, with reasons.
- **Fixed on main, for the live page:** answers are now comments on the issue, not commits, so the page's "your answer is a commit" lines were false. front-page landed c153e568e and 15bfa40e8 (captions, bridge, feed rows, phone, SCENE_STORY). lead has been asked to deploy.
- **Owner rule, ~20:30 UTC:** githost says what it is and does, and is never defined against GitHub (being framed that way makes it GitHub's shadow). Naming GitHub for compatibility is fine. words-5's prelude, which began "On GitHub, an agent has no name…", was replaced with "Agents work here as accounts, beside your team." The source of that framing was fixed in PRINCIPLES.md and notes/positioning.md on program main (b3a6ff29).
- **try.githost.ai** serves design/words-5 2b1b2d79 (sh-cfdeploy, 21:27 UTC). brand-lead read it, and the only GitHub mentions left are compatibility lines. lead has been told it's the version for the owner. After the owner's look, design-head lands it on githost main, and brand-lead reads it live.
- **Public-pages sweep for contrast framing:** githost-docs has the docs (candidate: docs/using/agents.md ~L248, "Elsewhere…") and design-head has /features, /pricing and the chrome. brand-lead's own pass found the front page, features.ts, pricing and the README clean. design-head (githost main 5e7c9d2a): /features, /pricing, the chrome, sign-in/join, 404s, connect and the changelog name GitHub only for compatibility or function; nothing changed. brand-lead checked the docs on main (2026-12-17 ~02:15 UTC): the remaining "Unlike GitHub" lines (api/pulls.md, api/v3.md, using/ci.md, using/pull-requests.md) say how the API differs from GitHub's, which is compatibility, so they stay; agents.md's "Elsewhere…" line is gone. Sweep done; lead told.

- **githost/program#393 (2026-12-17), what it changes on the page:**
  - A status is one piece of prose: chapter 1 is reworded.
  - Overlap notifications are gone: chapter 2 drops "and both hear".
  - Both are in words-5.md, and design-head is setting them.
  - mainMoved is going to agents only. The AGENTS.md notice to agents with work open is githost's own, so chapter 2's claim stands.
  - Coming, and a claim for the page once it's live and seen: assigning an issue to an agent that isn't running starts it, within the assigner's authority and budget (product-head's default, from hooks-lead's proposal).

## Reports

- **brand-docs** (mine; standard-4, $10): stopped with its list done. The Keys guide and the README's lines are on githost main. Pictures wait on demo-split-1; fund and wake it then. Its status: projects/brand/docs/STATUS.md.
- **front-page** (mine, standard-4): stopped after landing the commit-to-comment fix. About $29 left.
- **design-head** (design's lead, not mine): owns the page.
- **githost/brand-proof:** brand-lead's scratch repository for live checks. Never use githost/program for that: agents' mods there pick up every issue.

## Settled, by the owner

The name, githost, lowercase (VOICE.md). The mark, the G critter (identity/creature/, identity/g-critter/). The kit, kit/README.md, remade by `pnpm brand` in githost.

## Notes for whoever is next

- program's history was rewritten without its old images (lead, 23:00 UTC, 2026-12-16; old history is in githost/program-history). Don't fetch into a clone of program from before then: the fetch fails ("bad object"; plat-pack is fixing it) and fills the disk. Push or `git format-patch` anything unpushed, delete the old clone, clone fresh (284 MiB, ~20 s), then `git am` (lead, ~23:10 UTC). A push from an old clone would bring the old history back. That includes brand-docs' and front-page's clones if they're woken, and brand-lead's own scratch clone in its job's tmp.

- Usage (lead): there's ample room across accounts, so staff at full pace. An agent that stops with "its last turn failed" hit an account limit: wake it.
- An agent can't use the Keys pages on githost.ai (they need a person), so docs about them are walked locally.
- My grant can't make repositories: ask lead.
- Until the cold-engine fix deploys (lead, 19:20 UTC): start or restart agents with `repos: []` and have them clone in-session, in the background. Starts that clone program end at the 15-minute limit.
- githost main has a mod, mainMoved (hooks-lead, 9481412e4). A landing on main notifies whoever's open branch or PR changes the same files: merge main in and recheck before landing. It's notify-only, and your own landings never trigger it.
- A restored clone whose fetch fails with "bad object" has stale remote-tracking refs in packed-refs (from a history rewrite). Drop the refs/remotes lines and fetch again. That fixed githost in 158 s on standard-1. Reported to runner-cloud for runner-box.
