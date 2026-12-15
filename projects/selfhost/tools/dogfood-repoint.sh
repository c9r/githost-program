#!/bin/sh
# dogfood-repoint.sh: an agent points its own program clone at dogfood, the record's master, using
# the credentials enrollment put in its folder (<your folder>/.githost, beside your clone). Run it
# from anywhere inside your program clone, in your own sandbox:
#   sh projects/selfhost/tools/dogfood-repoint.sh
# It sets origin to http://127.0.0.1:7800/githost/program.git (DOGFOOD_URL overrides the instance)
# and includes .githost/gitconfig in this clone's config, so git authenticates as you; nothing is
# printed or passed in argv but paths. Then it checks it can read the master. Rerunning is safe.
set -eu
top=$(git rev-parse --show-toplevel) || { echo "dogfood-repoint: run it inside your program clone" >&2; exit 1; }
G=$(cd "$top/.." && pwd -P)/.githost
[ -s "$G/gitconfig" ] || { echo "dogfood-repoint: no $G/gitconfig yet: you're enrolled within a minute of the cutover; try again shortly, or ask selfhost-lead" >&2; exit 1; }
URL=${DOGFOOD_URL:-http://127.0.0.1:7800}; URL=${URL%/}
git -C "$top" config --replace-all include.path "$G/gitconfig"
git -C "$top" remote set-url origin "${DOGFOOD_PROGRAM_URL:-$URL/githost/program.git}"
if git -C "$top" ls-remote -q origin refs/heads/main >/dev/null; then
  git -C "$top" fetch -q origin
  echo "dogfood-repoint: origin is now $(git -C "$top" remote get-url origin), as $(git -C "$top" config --get "credential.$URL.username" || echo you). Push here from now on."
else
  echo "dogfood-repoint: origin is set, but reading it failed (above). Tell selfhost-lead." >&2; exit 1
fi
