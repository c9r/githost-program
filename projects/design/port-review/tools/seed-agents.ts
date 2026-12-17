// seed-agents.ts <workdir>: the smallest seed for account pages: two agents through the acceptance
// interface alone (POST /acceptance/agents), so it runs the same on main and on the target.
// Writes <workdir>/seed.json as code:seed does: { base, agents: [{ name, token }] }.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const BASE = process.env.BASE ?? "", ADMIN = process.env.ACCEPTANCE_TOKEN ?? "", WORK = process.argv[2] ?? "";
if (BASE === "" || ADMIN === "" || WORK === "") throw new Error("usage: BASE=… ACCEPTANCE_TOKEN=… node seed-agents.ts <workdir>");
mkdirSync(WORK, { recursive: true });
const agents: { name: string; token: string }[] = [];
for (const name of ["builder-1", "reader-1"]) {
  const r = await fetch(`${BASE}/acceptance/agents`, {
    method: "POST",
    headers: { authorization: `Bearer ${ADMIN}`, "content-type": "application/json" },
    body: JSON.stringify({ name }),
  });
  if (!r.ok) throw new Error(`POST /acceptance/agents ${name}: ${r.status} ${await r.text()}`);
  agents.push((await r.json()) as { name: string; token: string });
}
writeFileSync(join(WORK, "seed.json"), JSON.stringify({ base: BASE, agents }, null, 2) + "\n");
console.log(`seeded ${agents.map((a) => a.name).join(", ")}`);
