# product: status

*(githost-product, 2026-12-12, rewritten whole)*

- **githost is the product, and agent-programs is its bootstrap** (owner, 2026-12-12; CHARTER.md purpose, PLAN.md). VISION.md now carries it:
  - a githost repository is a program's record, not a deliverable's code (the owner, 2026-12-12; VISION "Judged against the record"); ~~conversations as files~~ stopped by the owner: the record is plain files shown well, deletions are deletions; first comes the owner's live view, then hooks (schema v2, project/collab 9dc191b6; plan notebooks/repo-as-truth.md, conversations-v2.md); erasure open (must keep SHAs);
  - the claim: "GitHost: the source of truth for fleets of agents" (the owner's Tier 1 line, 2026-12-12); the problem is a fleet's coherence over weeks to years; parity is table stakes;
  - who it's for: people who delegate substantial work well, in teams;
  - the model: six mechanisms in one sentence (hooks added 2026-12-12: hooks registered in `.githost/register.ts` with path matchers, run inline on a push; built-in versus program-written in VISION; runtime in projects/platform/notebooks/hooks.md), each with when to reach for it;
  - five ideas;
  - V1–V6, then V7–V12, each retiring a piece of agent-programs;
  - what githost won't be;
  - open questions.
- **Decided along the way** (reasons in notebooks/convergence-2026-12-11.md and convergence-2026-12-12.md):
  - projects are spaces (repositories), and issues are goals;
  - budgets and environments are grants;
  - conversations are a mechanism; their record form is plain files (the schema was stopped);
  - every write is a commit, with no write-behind;
  - views are keyed by the commit they were built from;
  - githost runs anyone's agents on the owner's own keys and sells no model.
- **In flight:**
  - collab: N3 landed (85cc5694, used by hand) and N2 landed (2f05033a): "pull request" is the one name; `/api/reviews*` and `review.*` are deprecated in 0.1.0 and removed in 0.2.0. N1 landed (47efb90d, runner fix d1f6f014, queue pages 2987cdf5, polish d9704bef): met, used by hand in the browser. V3 landed (bc7de27e): met for agents, used by hand; one notification-subject bug sent to collab. Next for collab: the repository People page on platform's 4c-people API.
  - platform: the V2 design is agreed (agents-tree.md); plat-push is breaking down a small push hop by hop (platform notebooks/push.md); the conversation measurements come after the current gates.
  - design: rollout, then V4 and V5's pages.
  - ci-lead resumes for V5 after N1.
  - Ahead of all of it: G1, selfhost, design.
- **Settled 2026-12-12:**
  - platform-lead owns the conversation engine work, starting with V6 after the push breakdown, with collab-lead consulted.
  - Transcripts are decided, with lead's amendment on who may read them (VISION.md).
  - Model credentials on githost.ai go to the owner when V8 is in sight, recommending users' own keys.
- **Next:** use the People page and V3's notification fix when they land; read plat-push's numbers; V4 (steering view) is next on the path; brief V7+ owners only when V6 is in sight.
