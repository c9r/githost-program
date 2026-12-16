#!/bin/bash
# What a call costs from inside the container: straight out, through an intercept with no stand-in in it, and
# with one (one question, in an object). The same outside address each time. Needs the container started.
cd "$(dirname "$0")" || exit 1
T='cat > /tmp/t.mjs <<"EOF"
import https from "node:https";
const [label, held, n = 60] = process.argv.slice(2);
const agent = new https.Agent({ keepAlive: true, maxSockets: 100 });
const one = (a) => new Promise((ok, no) => { const t = performance.now();
  https.get("https://www.cloudflare.com/cdn-cgi/trace", { agent: a, headers: held === "key" ? { authorization: "Bearer " + process.env.TRACE_TOKEN } : {} }, (r) => { r.resume(); r.on("end", () => ok([performance.now() - t, r.statusCode])); }).on("error", no); });
const say = (what, all) => { const ms = all.map((x) => x[0]).sort((a, b) => a - b); const at = (q) => ms[Math.floor(q * (ms.length - 1))].toFixed(0);
  console.log(label, "|", what, "|", "half", at(.5), "| 95%", at(.95), "| most", at(1), "|", [...new Set(all.map((x) => x[1]))].join()); };
await one(agent);
const kept = []; for (let i = 0; i < n; i++) kept.push(await one(agent)); say("one connection", kept);
const fresh = []; for (let i = 0; i < 20; i++) fresh.push(await one(new https.Agent())); say("a new connection each", fresh);
const t = performance.now(); const burst = await Promise.all(Array.from({ length: 300 }, () => one(agent))); say("300 at once over 100 connections, " + (performance.now() - t).toFixed(0) + " ms in all", burst);
process.exit(0);
EOF
node /tmp/t.mjs'
for round in 1 2; do
  [ $round = 1 ] && ./run.sh exec "$T 'no intercept     ' none"
  [ $round = 1 ] && ./run.sh trace
  ./run.sh exec "$T 'intercept, no key' none"
  ./run.sh exec "$T 'intercept, a key ' key"
done
