# Architecture: plan

*architect, 2026-12-17. The order in which githost moves onto MECHANISMS.md. Decided by lead as proposed, 2026-12-17
(program STATUS, priority 3). Rows are in GAP.md.*

## How I ordered it

1. **What's already moving finishes first.** Half-moved mechanisms are the worst state, since both exist.
2. **Then what everything else builds on.** A mechanism that other projects call every day spreads its special cases into
   their code until it's fixed.
3. **Then what's drifting now,** where the duplication is already causing bugs.
4. **Big but contained last.** Its cases sit in one area and don't grow while they wait, provided new work follows the
   architecture from today.

New work follows MECHANISMS.md from today, whatever the order: no new page reads a DO directly, no new reason outside the
table, no new store, no vendor branch. The order is only about moving what exists.

**What each move must keep for people** is product-head's: program `projects/product/requirements.md` on
project/product, with a "done when" product-head judges live for each move.

**Order change proposed (to lead):** the UiApi page-read path, decided 2026-12-14 and not yet built, comes right
behind secrets. It's the enabler of "no new page reads a DO directly". Moving the existing pages stays at step 5.

## Proposed order

1. **Secrets (§9).** Already moving (cs-2 is priority 1). After it lands:
   - `ClaudeKey` goes;
   - saved keys become a held-back attribute of GitHub's secrets, and `KeyAsk` goes with them;
   - one key ring, one name rule.

   Remote Control's sign-in and the login lease depend on this. *keys.*
2. **An agent's life is GitHub's account and run (§1, §7).** Partly moving: suspension (#146) is landing, and the cause is
   the run's `event`.
   - One conclusions table replaces the three ending vocabularies and the Claude-named causes.
   - Cut-offs become suspensions with causes.
   - The harness, model and effort become properties of the run.

   Every project reads agent state, and six vocabularies for it are where bugs and page confusion come from. *platform +
   runner.*
3. **Machines (§8): codespaces and liveness.** #145 is designed.
   - The codespace resource (cs-rest);
   - the per-codespace idle timeout;
   - fast cold starts and the same link;
   - "runner" meaning only a registered machine.

   It follows 2 because a session's run is what runs in a codespace. *runner + platform.*
4. **Delivery (§6): one reasons table.** It's small and drifting now: `key_ask` can't wake an agent, and reasons are
   missing from priority. Every feature adds a reason, so every week it waits adds a row to nine tables. Path watches and
   subscriptions get their names here too. *platform (inbox).*
5. **One API (surfaces).** Pages and MCP tools read through routes, and `/api/*` takes on `/api/v3`'s conventions. It's the
   largest move, and it's what makes "what a person sees, an agent can read" true. It goes page by page, starting with
   what agents need to see (ready for you, standing, spend). *platform + design + mcp.*
6. **Work (§4): issue files and decisions onto GitHub's.**
   - Finish the issue-file cutover, which PRINCIPLES.md already decided.
   - Decisions become delegation on review requests and approvals.

   It's contained in its area, and agents already use GitHub's issues. *platform (collab).*
7. **Authority (§2):**
   - token prefixes and checksum;
   - one prefix table for leak scanning;
   - connector grants at consent;
   - one delegation rule;
   - acceptance as an ordinary org.

   *platform, ci.*
8. **Budgets (§3) and the instance (§10):**
   - meter once;
   - one transfer;
   - Codespaces compute billed apart from CI;
   - prices, plans and caps as instance settings, with one settings resource.

   *platform + selfhost.*
9. **The record (§5):**
   - `.githost/config` → repository settings;
   - provenance served as activity.

   Small. *platform.*

## What this rests on, unchecked

- That cs-rest's codespace resource is far enough along to carry 3 without a redesign. Check with plat-codespaces.
- That the issue-file cutover is mostly done, as `project-items` comments ("until the cutover") suggest. Check with
  collab.
- That nothing besides `stop_agent` relies on today's session-ending vocabulary in a way 2 would break silently. A
  type change should surface it.
