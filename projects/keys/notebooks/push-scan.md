# Parity row #28: push protection in GitHub's shape, and `security_and_analysis`

*push-scan, 2026-12-17. Built on githost `proposal/push-scan/1`; its walk and tests aren't finished, and it isn't on main.*

## What it does

- **The refusal.** A push holding a githost token gets `GH013` and "push
  declined due to repository rule violations", with a block for each secret: commit, and `path:line` for a token.
- **The bypass.** Each token's block has GitHub's unblock URL
  (`/{o}/{r}/security/secret-scanning/unblock-secret/{id}`). The pusher alone sees or takes it, on that page or with
  `POST /repos/{o}/{r}/secret-scanning/push-protection-bypasses`. It takes GitHub's reasons, lasts 3 hours and is audited.
- **`security_and_analysis`.** Administrators read it, and set `secret_scanning_push_protection` by `PATCH /repos/{o}/{r}`
  or under Settings › Code security. `secret_scanning` is always `enabled`, and anything else there is a 422.

## Where it lives

- **Engine:** the receive's framed head carries `tokens_allow` (bypassed hashes, at most 32) and `tokens_report` (push
  protection off). `leaked.rs` `Seen::refusing` decides.
- **Repo:** the `secret-scanning` aspect, whose `push_bypasses` table holds a token's hash and place, never the token. The
  setting is in the repository's settings JSON, on by default, so it needs no migration.
- **Cost:** no added subrequests on a push. At most 32 rows are read as it opens, and 32 written when it's refused.

## Decisions, and what they rest on

- **No githost token lands unless its revocation is queued.** The engine answers every token it finds, let through or
  not, and the Repo refuses the push when the queue can't take them. A refusal gives an unblock URL only once they're
  queued. A push holding more than 32 is always refused, because a token that isn't named can't be revoked.
- **Push protection off doesn't stop revocation,** which is why `secret_scanning` can't be disabled.
- **The bypass covers githost's own tokens,** the one secret type githost finds (`leaked.rs`). It exists for test fixtures
  and dead tokens. Other providers' tokens aren't looked for: that's missing, not decided against.
- **"A key's new value from anyone but its giver takes it from the mirror and workflows" doesn't survive.** MECHANISMS.md §9
  removes saved keys and gifts, which are all it acted on.
- **Alerts aren't built.** GitHub's carries the secret, and githost keeps only a hash.
- **GH013's frame is from memory.** GitHub's docs show only the per-secret block, which matches. A real refusal from
  github.com would settle the rest.
