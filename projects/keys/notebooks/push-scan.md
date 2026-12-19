# Parity row #28: push protection in GitHub's shape, and `security_and_analysis`

*push-scan, 2026-12-19. On githost's main at 294a138482; live on githost.ai since the deploy of f44d1535a1, and walked there in part.*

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
- **Cost:** no added subrequests on a push. At most 32 rows are read as it opens. A refusal writes up to 32
  placeholders and prunes up to 32 expired ones (two statements of 16, each read through `push_bypasses_expiry`), so the
  receive commit declares 200 rows written. That number and the two bypass routes' rows are worked out from the
  statements, not measured: the rows suite's round pushes no token.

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

## The walk

On a running githost on GitHub's Linux machine, with git, gh, curl and Chrome, all of it passing:

- `git push` of a planted token refused with GH013, naming the commit and `config.env:2`, with its unblock URL.
- The unblock page shows the pusher the type, commit, location and reasons; it's a 404 to the site's administrator and to
  a signed-out visitor. Allowing it there, the same push then lands.
- The REST bypass: 200 `{reason, expire_at, token_type}` for the pusher, 404 for anyone else, and the push then lands.
- `security_and_analysis` read with curl and changed with gh; disabling `secret_scanning` is a 422; with push protection
  off a push lands. Settings › Code security turns it back on, and curl agrees.
- A live token let through answered 200 before its push and 401 once the push had landed.

It found two bugs, both fixed with tests: the Repo's parse of a receive's outcome (`git-messages.ts` `tokensOf`) dropped
`line`, so the refusal said `config.env`; and the API Worker didn't hand `secret-scanning` paths to the Repo, so the REST
bypass was a 404 even for its pusher.

## On githost.ai, 2026-12-19

With git and curl, on a scratch branch of githost/githost (never main, deleted after), and made-up tokens no
account has:

- A push holding one was refused with GH013, naming `config.env:2`, with its unblock URL.
- The REST bypass: 422 for a reason GitHub doesn't have, 200 `{reason, expire_at, token_type}` for the pusher, 401
  signed out. The same token then landed; a second, different one was still refused (`other.env:1`).
- The unblock page is a 404 signed out.
- The setting, read and changed by keys-lead, an administrator there: `secret_scanning` and
  `secret_scanning_push_protection` both read as enabled; a PATCH keeping push protection enabled answers 200 with the
  setting; one disabling `secret_scanning` answers 422. Push protection wasn't turned off on that public repository.
- Not walked there: push protection off letting a push through, the unblock page as its pusher (web pages need a
  browser session, not a token), and a live token revoked (it needs a token minted for the walk). All three were walked
  on GitHub's machine.
- A new branch's first commit is compared with the default branch for the repository's own rules, so an orphan
  commit is refused there as changing `.githost/config`; a commit on main's tip isn't.

- 2026-12-19, after 89092db493: a token's account id must be one an account can have (at most 2^53 - 1, as ids are
  JavaScript numbers). Pushed beside a real-shaped token in one file, a value with a larger id isn't taken for a token,
  and the push is refused naming only the real-shaped one (`keys.env:2`), so it's revoked.
  Why it mattered: the engine took any account id of up to 16 digits, but the Repo's engine client refuses an answer
  naming an id past 2^53 - 1. A push holding such a value beside a real token was answered with a 502, not GH013, and
  the real token's revocation was never queued (nothing landed, but the token stayed live). Found while tracing the
  let-through path for review; fixed in the engine (`leaked.rs` `MAX_ACCOUNT`) at ff9f0e9766, with a test pushing
  both in one file.

## Next

- Recognizing other providers' tokens.
