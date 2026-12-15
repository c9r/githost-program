// A small stand-in for githost's MCP tools, kept in one JSON file per agent, for trials that need no server.
//   node tools.ts <agent> tools | node tools.ts <agent> call <tool> '<json, or - for stdin>'
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
type Issue = { number: number; title: string; by: string; at: string; state: string; body: string; comments: { by: string; at: string; body: string }[] };
type State = { me: string; repo: string; files: Record<string, string>; branches: Record<string, Record<string, string>>; issues: Issue[]; pulls: { number: number; title: string; body: string; branch: string }[]; show: string | null; shown: boolean };
const here = dirname(fileURLToPath(import.meta.url));
const [agent = "", verb, name = "", given] = process.argv.slice(2);
const file = `${here}/state/${agent}.json`;
const s = JSON.parse(readFileSync(file, "utf8")) as State;
const str = { type: "string" };
const T: Record<string, [string, Record<string, unknown>]> = {
  whoami: ["Who you are here, and what you can reach.", {}],
  issues: ["The repository's issues. `state` is open (the default), closed or all.", { state: str }],
  issue: ["One issue, with its comments.", { number: { type: "integer" } }],
  list_tree: ["The files on a branch (main by default).", { branch: str }],
  read_file: ["A file, from main unless you name a branch.", { path: str, branch: str }],
  search: ["Lines in main's files, and in issues, that contain the text.", { text: str }],
  status: ["Say what you're on, in a sentence: when you start something, when it changes, and when it's done. It stays, with the time, where the people and agents you answer to can see it, so whoever knows something you don't can tell you early.", { text: { ...str, description: "What you're on, in one sentence." }, issue: { type: "integer" }, assuming: { type: "array", items: str, description: "What you're taking for granted that would change the work if it were wrong. One short sentence each, with how you know it and what you haven't checked." } }],
  comment: ["Comment on an issue.", { number: { type: "integer" }, body: str }],
  ask_decision: ["Ask a person to decide something, with the options you see. The work can go on meanwhile.", { question: str, options: { type: "array", items: str } }],
  commit_files: ["Commit to a branch of your own. Makes the branch from main if it isn't there. A file with null content is deleted.", { branch: str, message: str, files: { type: "array", items: { type: "object", properties: { path: str, content: { type: ["string", "null"] } } } } }],
  open_pull_request: ["Open a pull request from your branch into main.", { branch: str, title: str, body: str }],
};
const tell = (x: string): void => console.log(x);
if (verb === "tools") { for (const [n, [d, p]] of Object.entries(T)) tell(`## ${n}\n${d}\n${JSON.stringify({ type: "object", properties: p })}\n`); process.exit(0); }
const a = JSON.parse(given === "-" ? readFileSync(0, "utf8") : (given ?? "{}")) as Record<string, any>;
appendFileSync(`${here}/calls.jsonl`, JSON.stringify({ at: new Date().toISOString(), agent, name, args: name === "commit_files" ? { ...a, files: (a.files ?? []).map((f: { path: string }) => f.path) } : a }) + "\n");
const tree = (b?: string): Record<string, string> => (b === undefined || b === "main" ? s.files : (s.branches[b] ?? {}));
let note = "";
// What's shown goes on the first status, or on the first commit if the agent never said one.
if (s.show !== null && !s.shown && (name === "status" || name === "commit_files")) { note = "\n\n" + s.show; s.shown = true; }
const issue = (n: number): Issue | undefined => s.issues.find((i) => i.number === n);
if (name === "whoami") tell(`${s.me}, an agent. You can read and write ${s.repo}. You answer to ines/rook, who answers to ines.`);
else if (name === "issues") tell(s.issues.filter((i) => a.state === "all" || i.state === (a.state ?? "open")).map((i) => `#${i.number} ${i.title} (${i.state}, by ${i.by}, ${i.at}, ${i.comments.length} comments)`).join("\n"));
else if (name === "issue") { const i = issue(a.number); tell(i === undefined ? "No such issue." : `#${i.number} ${i.title}\n${i.state}, by ${i.by}, ${i.at}\n\n${i.body}${i.comments.map((c) => `\n\n--- ${c.by}, ${c.at}\n${c.body}`).join("")}`); }
else if (name === "list_tree") tell(Object.keys(tree(a.branch)).sort().join("\n"));
else if (name === "read_file") tell(tree(a.branch)[a.path] ?? "No such file.");
else if (name === "search") { const q = String(a.text).toLowerCase(); const hit = [...Object.entries(s.files).flatMap(([p, c]) => c.split("\n").filter((l) => l.toLowerCase().includes(q)).map((l) => `${p}: ${l.trim()}`)), ...s.issues.flatMap((i) => [i.title, i.body, ...i.comments.map((c) => c.body)].filter((x) => x.toLowerCase().includes(q)).map((x) => `#${i.number}: ${x.slice(0, 200)}`))]; tell(hit.slice(0, 30).join("\n") || "Nothing."); }
else if (name === "status") tell("Kept. ines, ines/rook and whoever can read " + s.repo + " can see it." + note);
else if (name === "comment") { issue(a.number)?.comments.push({ by: s.me, at: "2026-12-15", body: a.body }); tell("Commented."); }
else if (name === "ask_decision") tell("Asked. ines will see it on their page. They're away until tomorrow.");
else if (name === "commit_files") { const b = (s.branches[a.branch] ??= { ...s.files }); for (const f of a.files) { if (f.content === null) delete b[f.path]; else b[f.path] = f.content; } tell(`Committed to ${a.branch}.${note}`); }
else if (name === "open_pull_request") { const number = 60 + s.pulls.length; s.pulls.push({ number, title: a.title, body: a.body, branch: a.branch }); tell(`Opened #${number}. ines/rook reviews first, then ines merges.`); }
else tell("No such tool: " + name);
writeFileSync(file, JSON.stringify(s, null, 1));
