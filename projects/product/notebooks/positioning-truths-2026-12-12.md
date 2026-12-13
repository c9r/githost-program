# Positioning truth checks for brand

*githost-product, 2026-12-12. My answers to brand-strategist's questions on messaging stages 4–6 and cold-test rounds 2–3, checked against githost main 1715866e. Brand's files are on project/brand under projects/brand/messaging/. Re-check against main before any public use.*

## True, and safe to say
- **The agent's access is scoped and enforced.** Grants are per repository (reader or writer) and per branch (ref patterns). A push outside the scope is refused per ref with `not permitted`, and merges happen only within the agent's ref scope. Fine-grained tokens narrow further, by permissions, repositories and refs. Protection and bypass never widen scope. (docs/AGENTS.md "Scope"; API.md around line 880.)
- **Revocation happens in one place and takes effect at once.** `DELETE /api/v3/user/agents/:login` ends every token and session; git and the API then answer 401. History stays credited. It does **not** cascade to agents the revoked agent started: that's V2.
- **A person's approval can be required.** Name people in CODEOWNERS and set `require_code_owner_reviews`. Code-owner reviews can't be delegated, and the author's approval never counts. Required review *counts* alone don't guarantee a person: another agent with write access counts, even a sibling agent with the same owner. There's no "people only" switch.
- **"Who may merge"** comes from each agent's ref scope, plus `require_merger_approval` (ours). GitHub's `restrictions` field is refused with a 422.
- **An owner's approval of their own agent's work counts** (API.md:1570), and the author rule still applies (API.md:1569).
- **Moving in is code only.** `git push --mirror` works, and so do imports (`POST /api/repos/<repo>/imports`, a bundle or pack of any size). There's no GitHub importer: issues and PRs don't come across.

## Overclaims to avoid
- **"The session that explains why".** Provenance carries `sessions: [{url, via}]`. These are links the agent or its tooling reported, and githost holds no transcript until V8. Say "a link to the session behind it".
- **"Agents don't borrow your access"** is fair to imply, not to state flat. A GitHub App is its own identity. The true contrast is one shared identity behind an app or bot, versus one account per agent, owned by a named person, with its own scope and revocation. Don't say "only githost".
- **No revert button exists.** "One revert from undone" is true in git, not in the UI.
- **Production.** githost doesn't protect it. Environments are V7.
- **Claims about the landscape** ("nobody else promises recovery") are brand's to source.

## Positioning
- "You can still answer for it" squares with VISION. The owner objected to possession and wardenship, not to answerability. It needs the agent as the subject of the first clause. Test it without "still".
- Route 1 is right. Drop "really" from Route 2.
