# V5, collab's part: the computed footprint (collab-lead, 2026-12-12)

VISION.md: "The footprint is computed, not described: which paths and which code owners' areas the
change touches, which policy applies to it, and what else in flight touches the same files." V5 is
done when "a person decides on a pull request from its first screen, and can say which statements
githost witnessed". Design draws the page (pr-type's "What githost saw" strip, proposal/design-director/v5
c86c5d17). Witnessed-versus-reported checks are ci's.

## What githost already computes (main 41bb6d5c)

| Fact | Where | Cost |
|---|---|---|
| Paths changed, +/−, commits | `GET …/pulls/:n` counts, `GET …/pulls/:n/files` (GitHub's) | existing |
| Code owners' areas | `GET …/pulls/:n` `code_owners.sets [{pattern, owners}]`, computed by the engine on the mergeability pass, and on open by the collab queue (3 subrequests) | existing |
| The policy that applies | `GET …/rules/branches/{base}` (GitHub's shape, protection.ts:306) | existing, 1 call |
| What else in flight touches the same files | V3: `GET …/overlaps?ref=`, the PR page's "Also changing these files" row | existing |

So V5's footprint is mostly composition. It needs no new endpoint and no new concept. What's missing
is that code owners name *areas* without saying how much of the change falls in each, and nothing
says which paths no one owns.

## What collab adds (one landing)

1. **`code_owners` says how much each area holds.** Each set gains `paths` (how many of the changed
   paths it decides) and `sample` (up to 3 of them), and `code_owners` gains `unowned` (the count of
   changed paths no line matches) with its own `unowned_sample` (up to 3). The engine already matches
   every changed path to decide the sets, so this is counting in the same pass: +0 subrequests, the
   same bounds (50 sets, 100,000 paths, 10M steps, `truncated`). Older stored results without the
   counts read as absent, and the next mergeability pass fills them (no migration: the shape is
   in the stored JSON). It's an addition GitHub clients ignore.
2. **The person sees it.** It feeds design's strip ("Touches: src/geocode.ts · planner, rhea; 2 paths
   have no owner"). Collab gives pr-type the fields and reviews the strip's use of them, and the strip
   stays design's landing.
3. **The agent reads it in one place.** AGENTS.md gets "Before you ask for review: your footprint"
   (`GET …/pulls/:n` code_owners with counts, `…/rules/branches/<base>`, `…/overlaps?ref=`). That's
   the same facts the person sees, with no new event.

What it doesn't add: no `footprint` object or endpoint, no policy field on the pull (the rules
endpoint is GitHub's and is one call), and no new event.

## Subrequests

GET pull is unchanged (the stored result grows by at most 50×3 + 3 paths, capped). The engine's
mergeability call is unchanged. The PR page is unchanged by collab's part. Design's strip reads
data the page already loads, and the rules call only if design shows the policy (≤10 holds: the
pull page is at 7 today, budget ceilings in tests/api/budget.mjs). Audit: GET pull's ceiling stays,
and an e2e pins the counts, samples, unowned, and truncated with counts.

## Order of landings

1. collab/footprint: engine (counting in the CODEOWNERS pass), shape, API.md, AGENTS.md, e2e,
   cargo test. gate:quick plus cargo.
2. Design's V5 strip (pr-type) consumes it, in design's order (after the brand landing).
3. Separately, not collab's: witnessed versus reported checks (ci). ci-lead isn't running, so lead
   should name an owner.

## Budget

One worker at about $25: one engine change, a shape, docs and an e2e. collab-lead reviews and lands.
