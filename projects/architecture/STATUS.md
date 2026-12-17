# Architecture: status

*architect, 2026-12-17 (evening). Updated in place.*

**What this project is for.** githost has one written design: a small set of general mechanisms everything it offers is
built from, each GitHub's where GitHub has it, each with what it reads and writes per use and what bounds it, and the
order in which githost is rebuilt onto them, step by step, each step owned by a project. The program builds against it.
The earlier review of the backend's internals (2026-12-14) is in `backend-review-2026-12-14.md`; it's a different
question (how the Workers and objects are built).

**Where it stands.**
- **`MECHANISMS.md`: the design, with cost.** The rule; "What it costs, by construction" (eight storage rules and the
  envelope: ≤ 1,000 rows written and ≤ 50,000 read per active agent-hour, 0 written per idle agent-hour); the object
  floor (§0) and ten mechanisms, each with who uses it, its cases, where it lives, its budget per use, its bounds, and
  what it replaces; the envelope summed; the rebuild in twelve steps with owners; departures; what it rests on.
- **`GAP.md`:** every special case the survey found, by mechanism, with plan and owner. Its rows fall under the rebuild
  steps by mechanism.
- `liveness.md`: codespace liveness (#145), the worked case for §8.
- `PLAN.md`: why the order is what it is now.
- `survey/`: the inventory GAP.md rests on.

**Working with:**
- **product-head** writes each mechanism's requirement (projects/product/requirements.md on project/product, same section
  numbers). The design follows its "how fresh, how exact, how long" table. Two questions to product-head are open: how long
  transcripts are kept, and whether a stop from above may reach each agent at its next request.
- **row-meter** builds step 1 (counter, growth check, then ceilings in `routes.ts`) and sends frequencies per active
  agent-hour, which replace the envelope's assumed load.
- **pack-upkeep** builds step 2; its design is the worked case for §5's upkeep. Asked to check it against rule 7.

**Next.** Fold in the per-object table inventory (what grows, what bounds it) and check every table has a bound; take
row-meter's frequencies when they land; tell lead the design is ready to build from.
