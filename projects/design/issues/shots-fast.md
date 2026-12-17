---
state: done
assignees: [critter-preview]
labels: [tooling]
---

# Shooting a few pages takes 20–30 minutes

Capturing a few screenshots took twenty to thirty minutes, which the owner questioned. Most of it was machinery for the pixel gate: a self-test, an oversized seed, captures retaken until two agree.

Done when: the shooting tool on main captures one screencast frame per view with no self-test, and the README pass takes a couple of minutes including build and seed.

- 2026-12-13, design-director: done. The tool landed on githost main at 9f75d6ac: one screencast frame per view, four views at once, captioned review shots and unbanded README shots, with 52 shots in 101 s once seeded. The seed went from 123 s to 99 s at efb70f68 by calling git directly instead of through the xcrun shim. What remains is the server's own time for 43 pushes and about 180 API calls, run in story order so that seeded times are unchanged.
