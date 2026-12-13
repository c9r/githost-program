# product: status

VISION.md is current with every owner decision of 2026-12-12; next is a use pass on each live-view increment as it lands (the record summary's pass is done: notebooks/use-2026-12-11.md).

The model in VISION.md:
- a repository with `.githost/` is a program's record, with places named in config;
- hooks are registered in `register.ts`;
- the board runs over issue files, and watches notify once and wait until read;
- githost appears in the owner's Remote Control conversation as MCP views, where every owner act is one tap and lands as the owner's commit.

*(githost-product, rewritten whole 2026-12-12; history is in git)*

## Where things stand
- **The order** (VISION "Judged against the record"):
  1. the owner's live view (home, reading, plans, project pages: all on main);
  2. the decision page and decisions in For you (decided 2026-12-12: tools and data exist, the owner decides daily);
  3. the board;
  4. the rest of the V10a views, and hooks;
  5. grants on places, plus V2's remainder;
  6. the mirror becomes master;
  7. the agents move, local first: V8a runner, V10, V9, V11, V7, V8c containers, V8b, V12.
- **Decided today, with each design:**
  - `.githost/config` (strict YAML; `status`, `plan`, `projects`, `issues`, `board`, `builtins`): notebooks/hooks-2026-12-12.md;
  - hooks (register.ts, matchers, built-ins wrapped and never bypassed): hooks-2026-12-12.md, and platform's hooks.md;
  - plans, the board and watches: board-watches-2026-12-12.md, with collab's watches.md;
  - agent-programs' handover, the V7–V12 order, and V10a's views and attribution: handover-2026-12-12.md.
- **Stopped by the owner:** conversations as a file schema (the record is plain files, and deletions are deletions); transcripts on githost.
- **Use passes so far:** queue UI, V3 overlap, the People page and V5 witnessed checks (notebooks/use-2026-12-11.md). The V5 nit about approval wording is with collab.
- **Waiting on:**
  - the record home on the mirror (plat-record, pr-type);
  - plat-git's micro-update numbers;
  - V2-2 and V2-3.
