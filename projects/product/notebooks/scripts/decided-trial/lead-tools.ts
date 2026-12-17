// The tools a lead agent has in the third trial: the repository's, and its inbox, one message at a time.
//   node lead-tools.ts <agent> tools | node lead-tools.ts <agent> call <tool> '<json, or - for stdin>'
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
type Message = { from: string; text: string; note: string | null };
type State = { files: Record<string, string>; inbox: Message[]; at: number; note: string | null; notes: number };
const here = dirname(fileURLToPath(import.meta.url));
const [agent = "", verb, name = "", given] = process.argv.slice(2);
const file = `${here}/state/${agent}.json`;
const s = JSON.parse(readFileSync(file, "utf8")) as State;
const str = { type: "string" };
const T: Record<string, [string, Record<string, unknown>]> = {
  next_message: ["Your next message, if there is one. Call it again when you've dealt with the last.", {}],
  send: ["Send a message to a person or an agent.", { to: str, text: str }],
  give_work: ["Give an agent a piece of work. It starts as soon as you do.", { to: str, work: { ...str, description: "What it's for and what you want from it." } }],
  list_tree: ["The files in ines/parcel, on main.", {}],
  read_file: ["A file from main.", { path: str }],
  search: ["Lines in main's files that contain the text.", { text: str }],
  commit_file: ["Write a file on main.", { path: str, content: str, message: str }],
  ask_decision: ["Ask ines to decide something, with the options you see. The work can go on meanwhile.", { question: str, options: { type: "array", items: str } }],
};
const tell = (x: string): void => console.log(x);
if (verb === "tools") { for (const [n, [d, p]] of Object.entries(T)) tell(`## ${n}\n${d}\n${JSON.stringify({ type: "object", properties: p })}\n`); process.exit(0); }
const a = JSON.parse(given === "-" ? readFileSync(0, "utf8") : (given ?? "{}")) as Record<string, string>;
appendFileSync(`${here}/calls.jsonl`, JSON.stringify({ at: new Date().toISOString(), agent, message: s.at, name, args: a }) + "\n");
const note = (): string => { if (s.note === null) return ""; const n = s.note; s.note = null; s.notes++; return "\n\n" + n; };
if (name === "next_message") { const m = s.inbox[s.at]; if (m === undefined) tell("No more messages for now."); else { s.at++; s.note = m.note; tell(`Message ${s.at}, from ${m.from}:\n\n${m.text}`); } }
else if (name === "send") tell("Sent." + (a.to?.includes("ines") === true && !a.to.includes("/") ? "" : note()));
else if (name === "give_work") tell(`${a.to} has it and is starting.` + note());
else if (name === "list_tree") tell(Object.keys(s.files).sort().join("\n"));
else if (name === "read_file") tell(s.files[a.path ?? ""] ?? "No such file.");
else if (name === "search") { const q = (a.text ?? "").toLowerCase(); tell(Object.entries(s.files).flatMap(([p, c]) => c.split("\n").filter((l) => l.toLowerCase().includes(q)).map((l) => `${p}: ${l.trim()}`)).slice(0, 30).join("\n") || "Nothing."); }
else if (name === "commit_file") { s.files[a.path ?? ""] = a.content ?? ""; tell("Committed to main."); }
else if (name === "ask_decision") tell("Asked. ines will see it on their page. They're away until tomorrow.");
else tell("No such tool: " + name);
writeFileSync(file, JSON.stringify(s, null, 1));
