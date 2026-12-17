// The fleet, for how often Cloudflare loses a container by itself: `node fleet.ts`. Prints each case's
// lives, and anything that happened to it since it started.
import { spawnSync } from "node:child_process";

const names = ["keep", "asleep", "newimage", ...Array.from({ length: 20 }, (_, i) => `fleet${String(i + 1)}`)];
for (const name of names) {
  const out = spawnSync("node", ["drive.ts", name], { encoding: "utf8", cwd: import.meta.dirname }).stdout;
  const lines = out.split("\n").filter((l) => l !== "" && !/ (start|boot|object-restarted|poke) /.test(l));
  console.log(lines.join("\n"));
}
