# download: the runner on someone's own computer, without building it

*runner-download's notebook. Newest at the bottom. Times UTC. The program is `githostd` on main today and is to be
`githost-runner` (brand-lead, 2026-12-19: projects/brand/VOICE.md on project/brand).*

## 2026-12-19: what could have changed the plan, checked first

**Read** means from documentation or source. **Tried** means run.

### An upgrade under running sessions (the first thing to fix)

- Each session's settings name githostd by path, for the guard hook and git's credential helper
  (crates/githostd/src/runner.rs `files`, `git_as`). The path is `current_exe()`.
- **Tried**, with a small program laid out as Homebrew does it, upgraded while it ran: on Linux `current_exe()` is
  `Cellar/<name>/<version>/bin/…`, which the upgrade deletes. On a Mac it stays the link, which goes on working.
- **Read:** `brew upgrade` removes the old version by default. The guard's command ends in `|| exit 2`, so with the program
  gone every tool call is refused. The walls hold and the agent can't work, and its git has no credential.
- **Fix:** it names itself by the path it was run as, when that leads to the same program. Branch
  fix/githostd-outlives-its-upgrade on githost (tried below).
- **Follows from it:** a new version's `guard` and `credential` are run by sessions an older one started. The rules file and
  those arguments have to stay readable from one version to the next.

### Signing for the Mac: what's missing, and who can give it

Read from Apple's pages and `notarytool --help`. Nothing has been signed.

- Apple Developer Program, 99 USD a year. A person's legal name is in the signature if they enrol as a person. An
  organization needs a legal entity and a D-U-N-S number.
- **Developer ID Application certificate** with its key (.p12 and a password). Only the Account Holder can make it.
- **App Store Connect API key**, a team one, made by an Admin (.p8, key ID, issuer ID). Individual keys can't notarize, says
  Apple's page. The role it needs isn't stated there.
- **Where:** five secrets in a GitHub environment `release` on githostai/githost, limited to release tags, with a person
  approving each run.
- Lapsed: signed copies go on working. **Revoked: they stop launching.**
- A ticket can't be stapled to a bare program, so a quarantined copy's first check needs the network.
- **Without it:** a browser download is blocked until Open Anyway in System Settings. Homebrew documents quarantine for casks
  and not for formulae, so **a formula, not a cask**. Still to be tried on a clean Mac, as is a script with curl.

### Homebrew

- `brew install <org>/tap/<formula>` needs a repository named `homebrew-tap`. Third-party taps have to be trusted since 6.0;
  installing by the full name trusts that formula alone. (Read.)
- `githost-runner` and `githostd` are free in homebrew-core, homebrew-cask, their aliases and renames, and on crates.io.
- **`brew uninstall` of a formula stops nothing:** its source has no service step. So leaving needs a command of ours, run
  first.
- **Homebrew's generated systemd unit can't set `KillMode`,** nor its launchd one `AbandonProcessGroup`. By default systemd
  ends everything in a service's group, the agents' sessions too. To be tried on both. Leaning to `join` writing the
  service file itself.

### The plugin beside it

`plugins/githost` is three files that import no package (`plugin.json`, `hooks.json`, `register.ts`). Leaning to carrying
them inside the program, so nobody sets `plugin_dir` and the two can't be of different versions. Not built.

### Versions and where it's built

- `v*` tags are already the server's releases (v0.10.10 is the newest), so the program needs a tag of its own.
- Neither githost.ai nor the GitHub copy has a release. Both can hold one.
- GitHub's machines: build only on that tag, never on a pull request. dist (git-hydrate's way) runs its plan job on pull
  requests by default and has at least six jobs to a release of four targets. A workflow of our own needs about three.
  Leaning to our own; not settled.

### Open

Windows; how someone hears they need an update; proof that a download is ours; the first trial on clean machines.

## 2026-12-19: the first trials

### The upgrade, under a real session

The walls proof (crates/githostd/tests/walls.rs: a real Claude Code, with a made-up githost and model) now runs githostd
from a Homebrew-style link, and upgrades it partway with the old version deleted.

| | Agent's own work | Its push after the upgrade |
|---|---|---|
| Linux, without the fix | stuck: the proof fails | never arrived |
| Linux, with it | all 16 checks work | arrived, as the agent |
| Mac, with it | all 16 checks work | arrived, as the agent |

Nothing hidden was read in either run with the fix. The upgrade here moves a link and deletes a folder, as `brew upgrade`
does. `brew upgrade` itself was run only with no session going (below).

### Installing unsigned (GitHub's Mac and Ubuntu, a local tap, the program built from the fix branch)

- **Mac, Homebrew 7.0.21:** `brew install githostai/tap/githost-runner` said "Trusted formula" and asked nothing. The program
  has no quarantine mark, and it ran with no warning.
- **Mac, curl and tar:** no quarantine mark either, and it ran.
- **Mac, as a browser's download: not shown.** Marked the way Safari marks one, it ran there without a dialog. That Mac
  doesn't behave as Apple describes a person's, so it can't show what they'd see. `spctl` does say "rejected".
- **Linux, Homebrew:** it brought bubblewrap and socat with it, and `brew uninstall` took them away again.
- **`brew upgrade` deleted the old version on Linux.** On the Mac both versions stayed, and `brew uninstall` then removed
  only the newer. Not looked into; that machine may have cleanup turned off.
- 4 MB to download on a Mac and 4.6 MB on Linux; about 10 and 12 MB installed.
- **Older Linux systems:** the static build starts on Debian 11, Ubuntu 20.04 and Alpine 3 (a second trial; the first cut off
  its own output). Only its usage line was run there.

### As a service, with an agent in the middle of a command

A real Claude Code session, the model and githost made up, the service started by launchd on GitHub's Mac and by systemd on its
Ubuntu. The agent's command writes a number each second, so it shows whether it's still going.

| | Service file | Stopped | Started again |
|---|---|---|---|
| Mac | as Homebrew writes it | command goes on | goes on |
| Mac | with `AbandonProcessGroup` | goes on | goes on |
| Linux | as Homebrew writes it | **killed, with Claude Code's daemon** | session reported asleep |
| Linux | with `KillMode=process` | goes on | goes on |

- **So `join` writes the service file itself,** not `brew services`: on Linux every restart of the runner, an upgrade's
  included, would end everyone's agents. A Mac doesn't need it, because Claude Code's daemon leaves the service's process
  group, but that's Claude Code's doing and could change. `AbandonProcessGroup` costs one line.
- **systemd's user services end when the person signs out,** unless lingering is on (`loginctl enable-linger`; the trial had
  it on). Not tried without it.

**A restart of the computer** was simulated: every process killed at once, then the service started. On the Mac, twice:

- The conversation is kept, and the session is woken with the same id.
- **githostd tells githost the session is `asleep`, `waiting`.** That's what it says of an agent that finished its turn, so
  nobody can tell this one was cut off in the middle, and nothing starts it again.
- A `wake` from githost was answered `ok` and `running`, but the model wasn't asked anything in the next 40 seconds. The
  made-up githost had no message waiting for it, so this doesn't show what a real one would do.
- What it would take: githostd knows at start which sessions were working when it last looked and whose processes are gone. It
  would have to say "cut off" rather than "waiting", and githost would wake them with a message saying so.
- The Linux run with our file doesn't count: some of Claude Code's processes outlived the kill.

## Decisions

- **Homebrew first, then a script with curl. No browser download until it's signed** (runner-lead agrees).
- **`join` writes the service file itself,** with `KillMode=process` on Linux. Where lingering is off it says what that means
  and offers the command, and doesn't turn it on quietly (runner-lead).
- **`join` asks two things, at a terminal only:** whether this account may start agents here, and whether to start at sign-in.
  It sends the one-time code alone to learn whose it is, and the computer's name only after the yes (with design-chief).
- The restart is githostd-edge's. The trial that showed it is in projects/runner/tools/service-trial.

## 2026-12-19: the plugin inside, and how a release is built

- **The upgrade fix is on githost main** (997e8ec3a5). Not tried: a real `brew upgrade` with an agent at work, and a session
  that an older version started.
- **githostd carries githost's plugin** (branch feat/githostd-brings-its-plugin, reviewed by runner-lead, not landed). At start
  it writes the files to `plugin/<hash of what's in them>` in its own folder, so a running session keeps the plugin it began
  with. The walls proof passed with the carried plugin on Linux and a Mac.
  - Someone who set `plugin_dir` earlier goes on with their old checkout's. githostd says so in a line at start.
  - A file added to `plugins/githost` has to be added to the list in plugin.rs; githostd's test says so (hooks-lead told).
- **The release workflow is our own, not dist** (branch feat/release-workflow). It's started by hand, on three machines, and
  with `draft` it leaves a draft release that a person publishes. Its tag is `runner-v<version>`.
- **How a download is checked as ours:** GitHub's signed record of which workflow and commit built each archive
  (`gh attestation verify <archive> -R githostai/githost`), and SHA256SUMS. Homebrew checks the sum in the formula. Not tried
  yet: the record is made only with a draft.

### Joining with a one-time code, and leaving: what's agreed

Nothing here is built. The code comes after the first release, where `join` takes the pasted credential.

- The code is twelve characters, with none that look alike. It lasts minutes, works once, and tries are limited. Wrong, used and
  expired get the same answer (access-set).
- The computer makes a key pair and proves it holds the private one by signing what githost asks it to. The first to ask with
  the code has it, in one write that only one can win (platform-head, access-set).
- **Three words show on both sides, from a list of at least a thousand. githost picks them at random when a computer takes the
  code, and never changes them for that code.** Derived from the public key, they could be matched by trying keys
  until three came out the same. They tell two computers apart; the connection is what checks githost (access-set agrees).
- If another computer took the code first, the terminal says so, and to make a new one and choose "Not this computer" on the page.
- Nothing changes on the computer until the person presses the button, signed in themselves. `join` then lists what it changed
  and the command that undoes it.
- **`leave` stops the agents, saves their unpushed work to githost, then takes the computer off.** If a save fails it stops and
  names what's unsaved and where. A second, explicit command takes the rest off and leaves those folders. It says githost still
  lists the computer, where to remove it there, and that the credential stays good until then.

## 2026-12-19: Windows, and how a copy already installed gets updated

**Windows: through WSL 2, with the Linux program. No native Windows build.**

- Claude Code's sandbox runs on macOS, Linux and WSL 2. On native Windows its commands run unsandboxed (read, in a search of
  its documentation). The walls between agents on one computer are half that sandbox and half githostd's guard, so there
  an agent's shell could read the runner's credential and every other agent's folder.
- githostd itself also leans on Unix in fourteen of its source files (sockets, signals, file modes). That's work, not the reason.
- What would change it: Claude Code's sandbox on native Windows.
- **Not tried:** any of it under WSL 2. Open there: whether Claude Code's daemon and a systemd user service live on when the last
  WSL window closes.

**Updates: Homebrew does it, or running the install script again. The program never replaces itself** (proposed to runner-lead
and own-runner).

- Homebrew wouldn't know about a copy that changed itself. And a program that fetches and runs new code unasked is a lot to
  trust on someone's own computer.
- The upgrade fix is what makes this safe while agents work.
- So the person has to hear of it. Today githostd has no `--version` and tells githost nothing about itself. **The half that
  belongs in the first release:** `--version`, and `User-Agent: <program>/<version>` on every request, because a copy that
  doesn't say its version can never be told it's old. The other half, githost keeping it and showing "update available" with
  the command on the computer's page, can come after.

## 2026-12-19: installed from packed files, joined, and working (Linux and Mac)

GitHub run 50448626678, on githost's branches carrying the plugin, with the program packed as the release workflow packs it
and served from a local tap. The machine that installed it had no Rust.

- `brew install githostai/tap/githostd` said "Trusted formula", and brought bubblewrap and socat.
- `githostd join` with the credential githost showed (pasted on stdin), against a served githost. Then all 14 checks of
  tests/runner/githostd.ts with the fake `claude`: start, a push through its credential helper, sleep, two kinds of wake, a
  dropped connection, a stop that saved unpushed work, a resume with its memory, retire, and githostd killed silently.
- Under the same installed copy, a real Claude Code in its sandbox (the walls proof): 277 `kept`, nothing read, every `works`.
  That includes "githost's plugin", from the copy githostd carries, and the push arriving as the agent.
- **On a Mac too** (GitHub run 50450681273, its Homebrew's Rust removed first): the same 14 checks, and the same walls
  result, 277 `kept`, nothing read, every `works`.
- **Not tried:** a real `brew upgrade` with an agent at work. A real githost.ai account. Joining by code (not built).

**Versions:** only a release says a plain version (`githostd/0.1.0`). It's built with `GITHOSTD_RELEASE` set, and doesn't
compile if that isn't Cargo.toml's number. Anything else says `-dev`. Every request githostd makes as the runner carries it
as its User-Agent.

| Still to come, for an update to reach people | Whose |
|---|---|
| githost keeps the version it's sent, beside `last_used_at` | platform, after the first release |
| The computer's page says an update is out, with the command | platform, with settings-pages |
| A copy that sends no version reads as old | the same change (own-runner's point) |

## 2026-12-19: `leave`, as it will be built (before the first release)

Order (runner-lead): the rename, then `leave`, then the release. The formula's caveats tell people to run `leave` before
`brew uninstall`, so it has to be in the first release.

- **One `githostd` per folder:** `run` holds a lock on a file in its home, which it doesn't today. `leave` takes the same lock,
  so it never works beside a running one. If one is running it stops and says how to stop it (the service's command, once
  `join` writes one).
- **Each session is ended as a stop ends it** (runner.rs `end`): Claude Code's session stopped, what it left running stopped,
  unpushed work pushed to `ended/<agent>/<time>`, transcript closed. That needs the runner's credential, so it comes first.
- **githost hears it in a report:** each session `ended`, with why ("the computer left githost"). Only a session reported
  `ended` ends there (docs/api/runners.md, the report). Sessions githost lists that aren't held here are reported ended too.
- **If any work isn't saved, it stops there**, names what isn't saved and where it is, and leaves the computer joined.
- **Then the computer takes itself off:** `DELETE /api/runner` with its own credential, a new request. It answers 204, and then
  401 like any dead credential. platform-head agrees: the record names the computer as the remover, and the owner's computers
  page says "removed itself" (settings-pages). access-set reads it before it lands.
- **Then what's ours on the computer:** the trust entry in Claude Code's settings, the service file once there is one, the
  credential and config. The agents' folders stay, and it says where.
- **A second, explicit command** (`leave --without-saving`, name to agree with design-chief) for when saving can't succeed or
  githost can't be reached. It takes the rest off, leaves those folders, and says that githost still lists the computer, where
  to remove it, and that the credential stays good until then.

**`DELETE /api/runner`: what access-set will check before it lands** (their words, shortened):

1. The account finds the runner from the credential alone, with verifyRunner's checks (version, kind `n`, the tail naming
   this account, lookup by hash, not removed). It revokes that row by the id it found, in the same transaction. No id comes
   from the request.
2. Not through `requireRunnerRole("owner")` and no person's sign-in: the credential is the authority. Every failure is
   verifyRunner's one 401.
3. Only that runner ends. Tests: another runner of the same account still verifies. A's credential with B's tail does
   nothing to B. One character off: 401, nothing changed. 204, then 401 on a second call.
4. A credential whose owner was revoked since: 204 or 401, either, picked and tested.
5. A fixed number of subrequests in apps/api's routes.ts, shedding before the account is called, as `/oauth/revoke` does.
6. Sessions as when the owner removes the computer. The owner hears it removed itself.

The server half doesn't depend on githostd's name, so it can be built before the rename.

## 2026-12-19: joining with a code replaces registering with a person's token

Decided by product-head (runner-lead). `join <code>` becomes the one way: the page makes the code, the person approves on the
website signed in, and the computer collects its credential. Token registration (`githostd register`, and a person's bare
token on `POST /user/runners`) goes in the same change, and the pasted-credential `join` once nothing needs it. The docs say
the one way.

**Order:** the removal fix, the rename, `leave`, join-with-code, then the first release with the service file, so the copy
people install already joins the one way.

**The harnesses:** about 15 tests and seeds make a computer with a person's token (tests/runner, tests/system, tests/api,
tests/parity, tests/web, scripts/seed-*). They move in that change to a signed-in session, as the web page registers. That
means claim.ts's session, its `githostSession` cookie or its raw token as the bearer, never the `ownToken` made from it, which
is a bare token and will be refused (access-set, platform-head). CI's runners and agents' containers don't use that path.

## 2026-12-19: a removed computer's queue, the name freed, and `leave` built

**On githost main:**

- **A removed computer gets nothing more from its queue** (merged as dfd46127c2). The queue hands a removed runner
  no jobs and refuses its socket. auth queues the queue's close in the same transaction as the removal, and retries it
  until the queue has it, for a removal by the owner and for one by the computer itself. access-set read both paths.
  It landed by fast-forward on its own checks. The other failures were main's: four web tests, which access-set has
  since fixed, and a project route on main that doesn't declare its rows.
- **crates/runner is `githost-job-runner`** (0775b1932d), which frees `githost-runner` for the program people install.
  The first check failed because scripts/build.ts matched the binary by its old name. The second failed on one
  unformatted test file. Unchanged on purpose: the retired Container's name, and the label inside each job's door
  secret (changing it would change every running job's secret as it deploys).

**`leave`, as built** (branch feat/githostd-leave, not landed yet):

- `run` and `leave` hold a lock on `<home>/githostd.lock`, so `leave` refuses while githostd runs there.
- **Each session is ended as a stop ends it** (`Runner::end`, cause `canceled`). Then one report tells githost that each
  ended "its computer left githost", including the sessions githost lists that aren't on the computer.
  - **Gap:** a report's ended entry carries only `why`, so githost's session doesn't list the ended branches that `leave`
    pushed. `leave` prints them. Carrying `kept` in a report would be a change to the queue's parser (platform).
- Work it can't save stops `leave` before anything is removed, and leaves the computer joined.
- Then `DELETE /api/runner` (204; 401 reads as "already off"), then the trust entry (only `hasTrustDialogAccepted`,
  Claude Code's other keys stay), `runner-token`, `config.json`, `state.json` and `sessions/`. The agents' folders stay,
  and so does `records.jsonl` (the log).
- `--without-saving` only stops the sessions (`claude stop`, the sweep), and goes on when githost can't be reached. It
  then says githost still lists the computer and where to remove it.
- Words reviewed by design-chief; their three changes are in.
- **The walk against a served githost** (tests/runner/githostd.ts) now ends with it: refused beside `run`, then the
  session ended with its work on its ended branch, `removed_by: "self"`, and the credential, socket and a new start
  all refused. From outside, the socket's refusal is the credential's 401 at the edge. The queue's own refusal is covered
  by repo's tests.
