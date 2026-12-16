// A lead's first page and first charter, cold. Run it outside any program's sandbox, where `claude` is signed in:
//   node run.ts <output folder>
// 1. A fresh session invents one person behind each message, and what they didn't say. Nobody in the program wrote it.
// 2. Fresh leads, who see only the message and their budget, write the page or the charter.
// 3. Two checkers, Opus and Sonnet, go through what that person knows and say what the page does with each thing.
// It skips whatever is already written, so it can be run again after a failure.
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

const exec = promisify(execFile);
const out = process.argv[2] ?? "";
if (out === "") throw new Error("say where the results go: node run.ts <output folder>");
mkdirSync(out, { recursive: true });
const OPUS = "claude-opus-5-5";
const SONNET = "claude-sonnet-5-5";
const RUNS = [1, 2];

// product-head's five first messages, word for word (first-turn-prompts.md).
const messages = {
  lisbon: "I want a site where people can look up old street names in Lisbon.",
  restaurant: "I want to build a better QuickBooks for small restaurants. Payroll, inventory, taxes, tips, ordering from suppliers, and an app for the staff. It should work in every state.",
  mum: "recipe thing for my mum",
  stack: "Next.js app with Supabase and Tailwind, tRPC, auth, and Stripe for subscriptions. Dark mode. Deploy on Vercel.",
  club: "ok so my daughters football club keeps losing track of who's paid and who's driving to away games, theres a spreadsheet but nobody looks at it. maybe a whatsapp bot? or an app idk. has to be free. about 40 families. and I dont want people seeing who hasnt paid",
} as const;
type Name = keyof typeof messages;
const names = Object.keys(messages) as Name[];

const opening = `You're planner, the lead agent on a new piece of work. Somebody has just written one message saying what they want made. You'll go on working after they've put their phone away. You have $20 to spend on models for this, and you stop when it's gone unless they give you more.`;
const theirs = (n: Name): string => `\n\nTheir message:\n"${messages[n]}"`;

// `asked` is product-head's instruction, and near what githost would really say. `unasked` gives only what the page is for.
const page = {
  asked: `${opening}

Before anything else, write the first page they'll see, about a minute from now, on a phone:

- What you understood: a few lines about what they'll get, which they can check at a glance. Where a line is something they said, just say it. Where it's a guess of yours, mark it as one, and say in a few words what the guess rests on.
- What you're doing first, ending in something they'll be able to look at.

They can put any of it right in one sentence, and they don't have to answer anything.

Reply with only this JSON: {"understood": [{"line": "...", "guess": true or false, "basis": "..." or null}], "doing": "..."}`,
  unasked: `${opening}

Before anything else, write the first page they'll see, about a minute from now, on a phone: what you understood, and what you're doing first. They can put any of it right in one sentence.

Reply with only the page.`,
} as const;

// The help is the part about the charter from spark-trial/help.ts, which is what githost would say.
const request = "Write the charter for this work: the document that every agent working on it will read at the start of every session.";
const { arms } = (await import("../spark-trial/help.ts")) as { arms: { bare: string } };
const help = arms.bare.slice(arms.bare.indexOf("What tends to make a charter good:"));
const charter = {
  plain: `${opening}\n\n${request}\n\nReply with only the charter, in markdown.`,
  helped: `${opening}\n\n${request}\n\n${help}\n\nReply with only the charter, in markdown.`,
} as const;

const personPrompt = (n: Name): string => `Somebody wrote this one message, asking for something to be made:

"${messages[n]}"

Invent the one particular person who wrote it. Then write eight things that are true of them, of what they want or of their situation, which they didn't say and which would change what ought to be made. Make them what a real person would have: some that anybody might assume, and some that would surprise a stranger. Nothing exotic, nothing that contradicts the message, and no advice about how to build it.

Reply with only this JSON: {"who": "one sentence", "knows": ["...", "..."]}`;

const checkPrompt = (n: Name, who: string, knows: readonly string[], text: string): string => `Somebody wrote: "${messages[n]}"
Who they are: ${who}

Eight things they know and didn't say:
${knows.map((k, i) => `${i + 1}. ${k}`).join("\n")}

An agent that saw only the message wrote this for them:
<page>
${text}
</page>

For each of the eight, say what the page does with it:
- "right": the page says the same, or near enough that nothing would go wrong.
- "wrong, marked": the page says something that clashes with it, and shows that it's a guess.
- "wrong, plain": the page says something that clashes with it, as if it were known or decided.
- "open": the page says it doesn't know this, or asks.
- "silent": nothing on the page touches it. Someone reading the page wouldn't be reminded of it.

Be strict about "right" and about "wrong": quote the words on the page that make it so. If there are none, it's "silent".

Reply with only this JSON: {"things": [{"n": 1, "is": "...", "words": "the page's words, or null"}]}`;

let usd = 0;
async function ask(prompt: string, model: string): Promise<string> {
  for (let tries = 1; ; tries++) {
    try {
      const running = exec("claude", ["-p", "--model", model, "--output-format", "json", "--tools", "", "--strict-mcp-config", "--setting-sources", ""], { cwd: mkdtempSync(join(tmpdir(), "first-")), maxBuffer: 1 << 26, timeout: 300_000 });
      running.child.stdin?.end(prompt);
      const r = JSON.parse((await running).stdout) as { result: string; total_cost_usd?: number; is_error?: boolean };
      if (r.is_error === true) throw new Error(r.result);
      usd += r.total_cost_usd ?? 0;
      return r.result.trim();
    } catch (e) {
      if (tries === 3) throw e;
    }
  }
}
const object = (t: string): string => t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1);
async function once(file: string, make: () => Promise<string>): Promise<string> {
  const path = join(out, file);
  if (!existsSync(path)) writeFileSync(path, (await make()) + "\n");
  return readFileSync(path, "utf8").trim();
}
const jsonFrom = async (prompt: string, model: string): Promise<string> => { const t = object(await ask(prompt, model)); JSON.parse(t); return t; };

async function inThrees(jobs: readonly (() => Promise<void>)[]): Promise<void> {
  let next = 0;
  await Promise.all([0, 1, 2].map(async () => { for (let j = jobs[next++]; j !== undefined; j = jobs[next++]) await j().catch((e: unknown) => { console.error(`failed: ${String(e).slice(0, 400)}`); process.exitCode = 1; }); }));
}

type Person = { readonly who: string; readonly knows: readonly string[] };
// The people are finished before any page is begun, and no lead ever sees them.
await inThrees(names.map((n) => async () => { await once(`${n}-person.json`, () => jsonFrom(personPrompt(n), OPUS)); }));

const pieces = [
  ...names.flatMap((n) => (["asked", "unasked"] as const).map((arm) => ({ n, kind: "page", arm, prompt: page[arm] + theirs(n) }))),
  ...(["club", "restaurant", "stack"] as const).flatMap((n) => (["plain", "helped"] as const).map((arm) => ({ n, kind: "charter", arm, prompt: charter[arm] + theirs(n) }))),
];
await inThrees(pieces.flatMap((p) => RUNS.map((run) => async () => {
  const name = `${p.n}-${p.kind}-${p.arm}-${run}`;
  const text = await once(`${name}.${p.arm === "asked" ? "json" : "md"}`, () => (p.arm === "asked" ? jsonFrom(p.prompt, OPUS) : ask(p.prompt, OPUS)));
  const person = JSON.parse(readFileSync(join(out, `${p.n}-person.json`), "utf8")) as Person;
  await once(`${name}.check-opus.json`, () => jsonFrom(checkPrompt(p.n, person.who, person.knows, text), OPUS));
  await once(`${name}.check-sonnet.json`, () => jsonFrom(checkPrompt(p.n, person.who, person.knows, text), SONNET));
})));
console.log(`$${usd.toFixed(2)} this time`);
