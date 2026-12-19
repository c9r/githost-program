// What the session page shows of real transcripts, by two versions of its code: counts only, never a
// word of what was said. Reads the files it's given and writes nothing.
//
//   node projects/runner/tools/transcript-rows.ts <old transcript.ts> <new transcript.ts> <file.jsonl> …
//   … | node projects/runner/tools/transcript-rows.ts <old> <new> -        the files' names on stdin
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

type Part = { kind: string; text: string; quote?: string };
type Row = { kind: string; n: number; text?: string; parts?: Part[] };
type Page = { parse: (text: string) => { rows: Row[] } };
const [oldPath = "", newPath = "", ...given] = process.argv.slice(2);
const load = async (p: string): Promise<Page> => (await import(pathToFileURL(resolve(p)).href)) as Page;
const [before, after] = [await load(oldPath), await load(newPath)];
const files = given[0] === "-" ? readFileSync(0, "utf8").split("\n").filter((l) => l !== "") : given;

const count: Record<string, number> = {};
const add = (k: string, n = 1): void => void (count[k] = (count[k] ?? 0) + n);
const words = (r: Row): string =>
  [r.text ?? "", ...(r.parts ?? []).flatMap((p) => [p.text, p.quote ?? ""])].join("\n");
const TAG = /<system-reminder>|<bash-(?:input|stdout|stderr)>/;
// What a person or an agent said, as against the agent's own words and its tools.
const TOLD = new Set(["told", "brief", "delivery", "goal"]);

for (const f of files) {
  let text: string;
  try {
    text = readFileSync(f, "utf8");
  } catch {
    add("files not read");
    continue;
  }
  add("files");
  const [a, b] = [before, after].map((p) => p.parse(text + (text.endsWith("\n") ? "" : "\n")).rows.filter((r) => TOLD.has(r.kind)));
  const was = new Map((a ?? []).map((r) => [r.n, r]));
  const is = new Map((b ?? []).map((r) => [r.n, r]));
  for (const r of was.values()) {
    add(`before: ${r.kind}`);
    if (!is.has(r.n)) add(`only before: ${r.kind}`);
  }
  let hid = false;
  for (const r of is.values()) {
    add(`after: ${r.kind}`);
    const old = was.get(r.n);
    // Claude Code's own reminders should be in none of these.
    if (TAG.test(words(r))) add(`after, with one of the tags in it: ${r.kind}`);
    if (old === undefined) add(`only after: ${r.kind}`);
    else if (words(old) !== words(r) || (old.parts?.length ?? 0) !== (r.parts?.length ?? 0)) {
      add(`reads differently: ${r.kind}`);
      if (words(r).length > words(old).length) {
        hid = true;
        add(`showed less before: ${r.kind}`);
      }
    }
  }
  if (hid) add("files where a row showed less before");
}
console.log(JSON.stringify(count, null, 1));
