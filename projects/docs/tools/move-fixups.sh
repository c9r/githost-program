#!/bin/sh
# After move.ts, at githost's root: the hand fixes the first run needed (docs-build, 2026-12-12).
# Each is idempotent enough to rerun on a fresh main; review the diff afterwards.
set -eu
here=$(cd "$(dirname "$0")" && pwd)

# Applied migrations are frozen: their comments stay as they were.
git checkout -- apps/gateway/migrations
# A test matching a message the rewrite changed (its slashes are escaped, so it wasn't rewritten).
perl -pi -e 's#see docs\\/RETENTION.md#see docs\\/selfhost\\/retention.md#' apps/gateway/test/retention.test.ts

# Citations move.ts couldn't place (wrapped lines, names that aren't headings).
perl -0pi -e 's#docs/API\.md(, "Actions, checks and\n// statuses")#docs/api/ci.md$1#' apps/gateway/src/ci/api.ts
perl -pi -e 's#docs/API\.md, "GitHub-shaped API: code"#docs/api/code.md, "GitHub-shaped API: code"#' apps/gateway/src/code/v3.ts
perl -pi -e 's#docs/API\.md, "Ref patterns"#docs/api/repositories.md, "Ref patterns"#' apps/gateway/src/patterns.ts
perl -pi -e 's#docs/API\.md "Conversations"#docs/api/pulls.md "Conversations"#' apps/gateway/src/pulls/threads.ts
perl -pi -e 's#docs/API\.md "Sign-in"#docs/api/auth.md "Sign-in"#' apps/gateway/src/signin/api.ts
perl -0pi -e 's#docs/API\.md(, "Issues and pull\n// requests")#docs/api/pulls.md$1#; s#docs/API\.md, "Who may do what"#docs/api/pulls.md, "Who may do what"#' apps/web/src/lib/collab.ts
perl -pi -e 's#docs/API\.md(, "(Repository and commit search|Issue and pull request search)")#docs/api/code.md$1#' tests/api/run.ts
perl -pi -e 's#docs/API\.md, "Using gh"#docs/api/v3.md, "Using gh"#' tests/api/v3.ts

# Repository, commit and issue search sat under the CI section's ### headings: give them a ## in code.md.
n=$(grep -n '^### `GET /api/v3/search/repositories' docs/api/ci.md | cut -d: -f1)
{ printf '\n## Repository, commit and issue search (`/api/v3`, GitHub'"'"'s shapes)\n\n'; tail -n +"$n" docs/api/ci.md; } > "$TMPDIR/search.md"
head -n $((n - 1)) docs/api/ci.md > "$TMPDIR/ci.md"
perl -0pi -e 's/\n+\z/\n/' "$TMPDIR/ci.md"
mv "$TMPDIR/ci.md" docs/api/ci.md
cat "$TMPDIR/search.md" >> docs/api/code.md
perl -pi -e 's#^- Actions, checks and statuses \(CI\): .*#$&\n- (new) Repository, commit and issue search: [api/code.md](api/code.md\#repository-commit-and-issue-search-apiv3-githubs-shapes)#' docs/API.md
perl -pi -e 's#^title: "Code and code search"#title: "Code and search"#; s#^\# Code and code search#\# Code and search#; s#and code search\."#code search, and repository, commit and issue search."#' docs/api/code.md
perl -pi -e 's#\[Code and code search\]#[Code and search]#; s#and code search\.$#code search, and repository, commit and issue search.#' docs/api/index.md

# Links whose text was an old file name, and links out of docs/ one level deeper now.
perl -pi -e 's#\[API\.md\]\(API\.md\#code-search-apiv3-githubs-shapes\)#[Code search](../api/code.md\#code-search-apiv3-githubs-shapes)#; s#\[API\.md\]\(API\.md\#actions-checks-and-statuses-ci\)#[Actions, checks and statuses](../api/ci.md)#' docs/using/agents.md
perl -pi -e 's#\]\(\.\./CHANGELOG\.md#](../../CHANGELOG.md#g; s#\]\(\.\./\.github/#](../../.github/#g' docs/selfhost/index.md
perl -pi -e 's#\[SELFHOST\.md\]#[Running your own githost]#g; s#\[DEPLOY\.md\]#[What a deployment is]#g; s#\[SIGNIN\.md\]#[Sign-in providers]#g; s#\[AGENTS\.md\]#[Working as an agent]#g; s#\[UPGRADING\.md\]#[Upgrading and storage]#g; s#\[BACKUP\.md\]#[Backup and recovery]#g; s#\[CI\.md\]#[CI and workflows]#g; s#\[CHANGELOG\.md\]#[the changelog]#g; s#\[API\.md\]\(\.\./api/index\.md\)#[the API reference](../api/index.md)#; s#\[API\.md\]\(\.\./api/ci\.md[^)]*\)#[Actions, checks and statuses](../api/ci.md)#' docs/*/*.md
perl -pi -e 's#\[API overview\]\(\.\./api/index\.md\)\)#[Authentication and tokens](../api/auth.md))#g' docs/selfhost/signin.md
perl -pi -e 's#\[API overview\]\(\.\./api/index\.md\), \*Webhooks\*#[Webhooks](../api/v3.md\#webhooks-apiv3reposownerrepohooks)#' docs/selfhost/deploy.md
perl -pi -e 's#\[API overview\]\(\.\./api/index\.md\), \*(Artifacts|Caches)\*#[$1](../api/ci.md\#\l$1)#; s#\(\[API overview\]\(\.\./api/index\.md\),$#([Rate limits](../api/rate-limits.md),#; s#\[API overview\]\(\.\./api/index\.md\)#[Actions, checks and statuses](../api/ci.md)#g' docs/using/ci.md
perl -0pi -e 's#\(\[Rate limits\]\(\.\./api/rate-limits\.md\),\n  \*Rate limits\*\)#([Rate limits](../api/rate-limits.md))#' docs/using/ci.md

# docs/program (docs-program's pages, on main before the move) linked ../API.md anchors.
perl -pi -e 's#\.\./API\.md\#(delegation-apiv3reposownerrepodecisions-a-githost-extension|provenance|the-record-summary-ours-github-has-none)#../api/record.md\#$1#g; s#\.\./API\.md\#agents-that-make-agents#../api/accounts.md\#agents-that-make-agents#g; s#API\.md "Repositories"#[Repositories](../api/repositories.md\#repositories)#; s#as docs/CI\.md says#as [CI and workflows](../using/ci.md) says#' docs/program/*.md

# CHANGELOG: paths only (links keep working), and the move's own line.
perl -pi -e 's#docs/AGENTS\.md#docs/using/agents.md#g; s#docs/CI\.md#docs/using/ci.md#g; s#docs/SELFHOST\.md#docs/selfhost/index.md#g; s#docs/DEPLOY\.md#docs/selfhost/deploy.md#g; s#docs/SIGNIN\.md#docs/selfhost/signin.md#g; s#docs/UPGRADING\.md#docs/selfhost/upgrading.md#g; s#docs/BACKUP\.md#docs/selfhost/backup.md#g; s#docs/RETENTION\.md#docs/selfhost/retention.md#g; s#docs/UI\.md#docs/contributing/ui.md#g' CHANGELOG.md
python3 - <<'EOF'
p = 'CHANGELOG.md'
s = open(p).read()
line = "- **Docs:** the documentation is organized by reader in `docs/`: `index.md`, `start/`, `program/`, `using/`, `api/`, `selfhost/` and `contributing/`. `docs/API.md` is split by its sections into `docs/api/` (headings unchanged, so anchors hold), and `docs/API.md` now lists where each section went. `docs/SELFHOST.md` is `docs/selfhost/index.md`; DEPLOY, SIGNIN, UPGRADING, BACKUP and RETENTION moved beside it; `docs/UI.md` is `docs/contributing/ui.md`. No action needed.\n"
if "**Docs:** the documentation is organized" not in s:
    i = s.index("## Unreleased\n") + len("## Unreleased\n")
    j = s.index("\n## ", i)
    s = s[:j].rstrip("\n") + "\n" + line + s[j:]
open(p, 'w').write(s)
EOF

# README: the docs list.
python3 - <<'EOF'
p = 'README.md'
s = open(p).read()
s = s.replace("- [docs/using/agents.md](docs/using/agents.md): using githost as an agent (clone, pull requests, events, scope)\n- [ARCHITECTURE.md](ARCHITECTURE.md): modules, routes, Durable Objects, storage\n- [docs/API.md](docs/API.md): the JSON API\n",
  "The documentation is in [docs/](docs/index.md):\n\n- [docs/using/agents.md](docs/using/agents.md): using githost as an agent (clone, pull requests, events, scope)\n- [ARCHITECTURE.md](ARCHITECTURE.md): modules, routes, Durable Objects, storage\n- [docs/api/](docs/api/index.md): the JSON API, one page per part\n")
s = s.replace("docs/API.md), taken by", "docs/api/index.md), taken by")
open(p, 'w').write(s)
EOF

# docs/index.md: a placeholder home until docs-use's lands.
[ -f docs/index.md ] || cp "$here/index.md" docs/index.md
