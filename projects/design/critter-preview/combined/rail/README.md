# Every rail node, PR by state (2x, day and night)

`rail-<state>-<mood>.webp`: each fixture PR's whole conversation column at 2x. `gutters-<mood>.webp`: the
gutters alone, side by side, in the order merged, closed, checks failing, conflicts, draft, and PR #5
(open, ready). Every node (critters, event icons, the merge station's state icon) is ringed 4px in the
page, so the rail stops at each node's edge.

- merged #16, closed #17 (closed here through the API, so it has a closed event), checks failing #12
  (`gated`), conflicts #3, draft #18 (opened here as a draft), open and ready #5.
- Force-push: the v3 API refuses PATCH on a ref (405), so #5 has no force-push event. A force-push, like a
  commit reference, renders through the same EventRow `.ev-icon` (git-commit icon) as the closed and
  label events shown, with the same opaque disc and ring.
