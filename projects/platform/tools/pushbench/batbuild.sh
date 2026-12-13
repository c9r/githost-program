#!/bin/zsh
# Build one bat-X checkout and copy its binaries into bat-X/prebin (GITHOST_PREBUILT).
set -e
D=$(cd "$(dirname $0)/.." && pwd)/bat-$1
# The caller's own agent folder (owner, 2026-12-12): ending the agent cleans its build.
export CARGO_TARGET_DIR="${CARGO_TARGET_DIR:?set CARGO_TARGET_DIR to <your agent folder>/target}"
cd $D
find crates -name "*.rs" -exec touch {} +
node scripts/build.mjs
rm -rf prebin; mkdir prebin
cp $CARGO_TARGET_DIR/release/githost-engine $CARGO_TARGET_DIR/release/githost-runner prebin/
cp -R apps/web/dist prebin/web
ls -la prebin apps/gateway/build/wire.wasm
