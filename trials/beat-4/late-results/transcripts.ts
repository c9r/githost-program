// Every page of each agent's transcript, as githost serves it, into <out>/<name>.jsonl.  node transcripts.ts <out> <agent>...
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const [out = "", ...agents] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
for (const agent of agents) {
  let offset = 0, text = "", complete = false;
  for (let i = 0; i < 200 && !complete; i++) {
    const r = JSON.parse(execFileSync("node", [join(import.meta.dirname, "call.ts"), "transcript", JSON.stringify({ agent, offset })], { encoding: "utf8", maxBuffer: 1 << 26, env: { ...process.env, NODE_USE_ENV_PROXY: "1", GH_BASE: "https://githost.ai", GH_RAW: "1", GH_TOKEN_FILE: join(import.meta.dirname, ".keys", "back-word") } }));
    text += r.text ?? ""; complete = r.complete === true || r.next === null || r.next === undefined || r.next === offset; offset = r.next;
  }
  writeFileSync(join(out, agent.replace("githost/", "") + ".jsonl"), text);
  console.log(agent, text.length, complete ? "complete" : "INCOMPLETE");
}
