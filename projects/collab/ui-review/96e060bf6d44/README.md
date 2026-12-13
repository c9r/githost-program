# Frames: satisfied gate, quoted reports, reviews only when the rule asks (collab-witness, 2026-12-12)

Shot from githost collab/witness-frame 740f807e (light and dark, 1440 and 390), with
`node scripts/ui-shots.mjs --shoot --only …` over the demo seed.

- **pull-satisfied** (#14, new seed case): a PR into stable whose required gate (app_id 15368)
  passed on githost's own run, with license-scan (any source) reported and rhea's approval. The
  merge box says Ready to merge; gate is "run by githost", license-scan is "reported by builder-7
  for ines" with its summary in quotes.
- **pull-reported** (#13): "All green" is now quoted as builder-7's words. The not-counted gate
  comes after the counted checks. Its overlap list is gone: after dcc11346, perf/prefetch is
  measured against stable, not main.
- **pull-blocked**, **branches**: the "protected" label replaces "merge by pull request only".

The Branches settings frame was reshot after bfc219e5 (the rule rows show only their ref).
