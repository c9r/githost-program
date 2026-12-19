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
  fix/githostd-outlives-its-upgrade on githost; its tests haven't finished yet.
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
