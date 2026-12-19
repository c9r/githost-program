# Parity row #28: push protection in GitHub's shape, and `security_and_analysis`

*push-scan, 2026-12-17. Brief from keys-lead. Branch: githost `proposal/push-scan/1`, unfinished.*

## Where it stands

- `proposal/push-scan/1` is on main as of today, and carries keys-run's pp-1, which cherry-picked clean. It has:
  - `security_and_analysis` read by an admin and taken on PATCH, both always `enabled`.
- Engine changes are pushed and build, but aren't tested in a system test yet:
  - The receive's framed head takes `tokens_allow`, the hashes of githost tokens the pusher took a bypass for, at most 32.
  - It also takes `tokens_report`, meaning the repository turned push protection off: tokens found are answered, the push isn't refused, and the Repo still has them revoked.
  - Each found token now carries its line, for GitHub's `path:line`.
  - The engine Worker passes it as ReceiveHead `tokens: {allow, report}`.
- **Next, in this order:**
  1. **Repo:**
     - a `push_bypasses` table, in a new migration: placeholder, hash, pusher, path, commit, reason, expire_at;
     - the setting `secretScanningPushProtection`, in the settings JSON and default true, so no migration;
     - openReceive sends the rule;
     - applyReceive writes the token refusal in GH013's shape, with one unblock URL per token (`/{o}/{r}/security/secret-scanning/unblock-secret/{placeholder}`), and inserts the placeholders in the refusal's transaction.
  2. **REST:**
     - `POST /repos/{o}/{r}/secret-scanning/push-protection-bypasses {reason, placeholder_id}`, the pusher only, 404 for anyone else. It answers `{reason, expire_at, token_type}` and lasts 3 hours.
     - `security_and_analysis.secret_scanning_push_protection` becomes a real toggle. `secret_scanning` stays enabled, because a githost credential found is always revoked.
  3. **Web:**
     - the unblock page, with GitHub's three reasons and "Allow me to push this secret";
     - a Code security section on the repository's settings page.
  4. The walk on a local githost, then send it to keys-lead.

## Decisions, and what they rest on

- **The bypass is for githost's own tokens, the secret type githost has.**
  - It's what GitHub's flow does: the pusher alone, a reason, 3 hours.
  - A token is revoked when it's first found, so a bypass lets only a dead or fake one into history, such as a test fixture. Today there's no way through for those.
  - Rests on: no real provider patterns being scanned yet (only `gh?_` tokens, leaked.rs).
- **Push protection off doesn't stop revocation.** `secret_scanning` reads `enabled` and refuses `disabled` with a 422, because a leaked githost credential is always ended.
- **Mirror-gift's clause** ("a key's new value from anyone but its giver takes it from the mirror and workflows") doesn't survive. §9 removes saved keys and gifts, and the mirror's token moves to the mirror's own settings. Nothing is left for it to act on, so the row should drop it.
- **Alerts aren't built.** GitHub's alert carries the secret, and githost keeps only a hash. A bypass row could answer `GET …/secret-scanning/alerts` later, without `secret`.
- **GH013's wording** is taken from GitHub's real refusals as I remember them. The docs show only the per-type block (`—— type ——`, `locations:`, `- commit:` with 9 characters, `path: file:line`), and that block matches.
