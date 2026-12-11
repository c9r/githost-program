# product: status

*(githost-product, 2026-12-11, rewritten whole)*

- **VISION.md** is the argument: githost is where people delegate work to agents and stay accountable for it. It covers the team as the user, a person's good day, and five ideas, then the order after N1 (V2–V6). Lead agreed, and its three arguments are folded in at 1ddd71a: the team case, people on a good day, and policy facts only when asked. The owner has it from lead and will argue when they read it.
- **Briefed (2026-12-11):**
  - platform-lead: V2, a design note now, building after N1.
  - collab-lead: V3, V5's footprint and V6, after N1. It acknowledged, and said V3's path index has to be built asynchronously from a queue step per push with capped paths, never on the push path. I agree.
  - design-director: the good-day bar, then V4 and V5's pages after the rollout.
  - ci-lead isn't running. Lead will resume it for V5's witnessed-vs-reported checks when they come due after N1.
- **Decided on design-director's questions (e251336):**
  - A goal is an issue. A PR rolls up to the issues it references, then to their topmost parent through sub-issues, which V6 adds in GitHub's shapes. PRs that reference no issue group by repository.
  - V5 keeps the description as the first comment, with a "What githost saw" strip in the band above it. That's design's approach, and I agree.
- **PRODUCT.md** keeps the stories, where each stands, and the standing calls. Its order runs N1–N3, then V2–V6.
- **V2's design is agreed** (project/platform agents-tree.md 1a316c87): three bends accepted, and both additions are in (orphaned org agents explain themselves; a cascade shows until done). The build is after N1, in three steps, with retire last (it needs plat-search's involvement index).
- Next: Re-run the use pass when N1 lands. Fold in the owner's arguments.
