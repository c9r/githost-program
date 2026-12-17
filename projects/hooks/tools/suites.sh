say='| tail -c 24000 | split -b 3500 - /tmp/p && for f in /tmp/p*; do echo "::error::$(sed "s/%/%25/g" $f | awk "{printf \"%s%%0A\", \$0}")"; done; exit 1'
exec node $CARGO_HOME/../away.ts -- \
 "pnpm typecheck > /tmp/out 2>&1 || { grep -v ' Done\$' /tmp/out $say; }" \
 "cargo test --workspace --locked > /tmp/out 2>&1 || { cat /tmp/out $say; }" \
 "pnpm --filter @githost/repo exec vitest run --shard 1/3 > /tmp/out 2>&1 || { cat /tmp/out $say; }" \
 "pnpm --filter @githost/repo exec vitest run --shard 2/3 > /tmp/out 2>&1 || { cat /tmp/out $say; }" \
 "pnpm --filter @githost/repo exec vitest run --shard 3/3 > /tmp/out 2>&1 || { cat /tmp/out $say; }" \
 "{ pnpm --filter @githost/engine --filter @githost/hooks test && pnpm check:workers && node --test tests/parity/parity.ts; } > /tmp/out 2>&1 || { cat /tmp/out $say; }" \
 "node --test tests/system/hooks.test.ts tests/system/watch-wakes.test.ts > /tmp/out 2>&1 || { cat /tmp/out $say; }" \
 "node --test tests/system/merge.test.ts tests/system/api-commits.test.ts tests/system/git.test.ts > /tmp/out 2>&1 || { cat /tmp/out $say; }"
