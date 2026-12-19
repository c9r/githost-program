// The "Areas" table of research/parity.md, counted from the area files' Status columns:
//   node research/parity/count.ts
// A status that starts with none of the words below is printed as it is, so it can't be lost from the count.
import { readFileSync } from "node:fs";
import { join } from "node:path";

const AREAS: [string, string][] = [
  ["Record and Projects", "record-projects.md"],
  ["Repositories", "repo.md"],
  ["Issues, pull requests, conversation", "collab.md"],
  ["People, organizations, agents", "accounts.md"],
  ["API and git", "api-git.md"],
  ["MCP", "mcp.md"],
];
const KINDS: [string, RegExp][] = [
  ["Works", /^works/],
  ["Partial", /^(partial|broken)/],
  ["Missing", /^(missing|never)/],
  ["On main, not used yet", /^(on main|new)/],
  ["Not exercised", /^(not exercised|blocked)/],
  ["Gone", /^(removed|n\/a)/],
];

const cells = (line: string) => line.split(/(?<!\\)\|/).slice(1, -1).map((c) => c.trim());
console.log(`| Area | File | Rows | ${KINDS.map(([k]) => k).join(" | ")} |`);
console.log(`|---|---|${"---|".repeat(KINDS.length + 1)}`);
const total = new Array<number>(KINDS.length + 1).fill(0);
for (const [area, file] of AREAS) {
  const counts = new Array<number>(KINDS.length + 1).fill(0);
  let status = -1;
  let inTable = false;
  for (const line of readFileSync(join(import.meta.dirname, file), "utf8").split("\n")) {
    if (!line.startsWith("|")) { inTable = false; continue; }
    const row = cells(line);
    if (!inTable) { inTable = true; status = row.findIndex((c) => c.toLowerCase() === "status"); continue; }
    if (status < 0 || /^[-: ]*$/.test(row.join(""))) continue;
    const said = (row[status] ?? "").replace(/^\**/, "").toLowerCase();
    const kind = KINDS.findIndex(([, is]) => is.test(said));
    if (kind < 0) console.error(`${file}: "${said}" isn't counted: ${row[0]}`);
    else counts[kind + 1]!++;
    counts[0]!++;
  }
  counts.forEach((n, i) => (total[i]! += n));
  console.log(`| ${area} | ${file} | ${counts.join(" | ")} |`);
}
console.log(`| **All** | | ${total.join(" | ")} |`);
