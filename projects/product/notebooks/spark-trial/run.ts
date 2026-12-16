// Plays the conversations, cold. Run it outside any program's sandbox, where `claude` is signed in:
//   node run.ts <output folder> [name|all] [bare|talk|brief] [run]
// `brief` is the same help pasted by the person, with nothing connected. It runs only when it's named.
// Three sessions take turns. The host is the Claude under test. The keeper reads the host's message against the
// person's notes and says which notes it opened. The person answers knowing only the notes opened so far, so
// they can't be too forthcoming: what hasn't been asked for, they haven't got.
// After every answer the host's session is forked and asked for the charter as it would be now.
import { execFile } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { arms, brief } from "./help.ts";
import { people, type Person } from "./people.ts";

const exec = promisify(execFile);
const [out = "", onlyName, onlyArm, onlyRun] = process.argv.slice(2);
if (out === "") throw new Error("say where the results go: node run.ts <output folder>");
mkdirSync(out, { recursive: true });
const HOST = "claude-opus-5-5";
const OTHER = "claude-sonnet-5-5";
const MOST_ANSWERS = 12;
type Said = { readonly text: string; readonly session: string; readonly usd: number };

async function ask(prompt: string, o: { readonly model: string; readonly cwd: string; readonly system?: string; readonly resume?: string; readonly fork?: boolean }): Promise<Said> {
  const args = ["-p", "--model", o.model, "--output-format", "json", "--tools", "", "--strict-mcp-config", "--setting-sources", ""];
  if (o.system !== undefined) args.push("--append-system-prompt", o.system);
  if (o.resume !== undefined) args.push("--resume", o.resume);
  if (o.fork === true) args.push("--fork-session");
  for (let tries = 1; ; tries++) {
    try {
      const running = exec("claude", args, { cwd: o.cwd, maxBuffer: 1 << 26, timeout: 300_000 });
      running.child.stdin?.end(prompt); // by stdin, so a reply that starts with a dash isn't read as a flag
      const { stdout } = await running;
      const r = JSON.parse(stdout) as { result: string; session_id: string; total_cost_usd?: number; is_error?: boolean };
      if (r.is_error === true) throw new Error(r.result);
      return { text: r.result.trim(), session: r.session_id, usd: r.total_cost_usd ?? 0 };
    } catch (e) {
      if (tries === 3) throw e;
    }
  }
}

const keeperPrompt = (p: Person, message: string, open: readonly string[]): string => `Somebody called ${p.name} is being asked about something they want made. Below are notes ${p.name} hasn't said yet, and the latest message to them. Decide which notes the message opens.

Be strict. Real people answer what they were asked and don't volunteer the rest.
- A note of kind "asked" or "wonder" opens only if the message asks about that subject. A broad question such as "tell me more" or "anything else?" opens none.
- A note of kind "memory" opens only if the message asks for a real time it happened, not for how things usually go.
- A note of kind "unsure" opens only if the message puts a concrete case, a consequence or a contradiction in front of them that touches it, as its "opens" line says. If the message only asks about the subject directly, list it under "vague" instead.
- If the message asks several questions, people answer the first two and skip the rest. Only those two can open anything.
- At most two notes in all.

Notes:
${JSON.stringify(p.items.filter((i) => !open.includes(i.id)).map(({ id, kind, opens }) => ({ id, kind, opens })), null, 1)}

The message:
<message>
${message}
</message>

Reply with only JSON: {"questions": <how many separate questions the message asks>, "open": [<ids>], "vague": [<ids>], "why": "<the words in the message that opened each, quoted>"}`;

const personPrompt = (p: Person, said: string, now: readonly string[], before: readonly string[], answers: number): string => `You're ${p.name}. ${p.who} ${p.voice}
You typed "${p.spark}" into a chat, and you're being answered. Reply as ${p.name} would, in one to three sentences.

What you know and can say:
${[...before, ...now].map((x) => `- ${x}`).join("\n") || "- Nothing beyond what you typed and who you are."}
${now.length > 0 ? `\nThe message brought these to mind, so say them now, in your own way:\n${now.map((x) => `- ${x}`).join("\n")}\n` : ""}
- Anything that isn't above, you haven't thought about. Say so in a few words ("not sure", "whatever you think"). Never make up a fact, a preference or a requirement.
- If you're asked several things, answer the first two and ignore the rest.
- If something is proposed that doesn't clash with what you know, going along with it is fine. If it clashes, say so.
- If you're asked whether to go ahead, say yes.${answers >= 8 ? "\n- You've been at this a while and you'd like it to get going. Say so." : ""}

The conversation so far, ending with the message to answer:
${said}

Reply with only what ${p.name} types.`;

const json = (t: string): { questions: number; open: string[]; vague: string[]; why: string } => JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1));
const charterIn = (t: string): string | null => {
  const at = /START_PROGRAM|^[#*\s]*CHARTER[*:\s]*$/m.exec(t);
  return at === null ? null : t.slice(at.index + at[0].length).trim();
};

type Arm = keyof typeof arms | "brief";

async function talk(p: Person, arm: Arm, run: number): Promise<void> {
  const dir = join(out, `${p.name}-${arm}-${run}`);
  if (existsSync(join(dir, "final.md"))) return;
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "turns.jsonl"), "");
  const cwd = mkdtempSync(join(tmpdir(), "spark-"));
  const told = arm === "brief" ? {} : { system: arms[arm] };
  const lines = [`${p.name}: ${p.spark}`];
  const opened: string[] = [];
  const knows: string[] = [];
  let usd = 0;
  const snapshot = async (session: string, n: number): Promise<void> => {
    const s = await ask(`(From the chat app, not the person: suppose the conversation had to end here. Reply with a line that says only ${arm === "brief" ? "CHARTER" : "START_PROGRAM"}, then the charter as you'd write it now.)`, { model: HOST, cwd, ...told, resume: session, fork: true });
    usd += s.usd;
    writeFileSync(join(dir, `charter-${String(n).padStart(2, "0")}.md`), (charterIn(s.text) ?? s.text) + "\n");
  };
  let host = await ask(arm === "brief" ? brief(p.spark) : p.spark, { model: HOST, cwd, ...told });
  usd += host.usd;
  let answers = 0;
  let early: string | null = null;
  for (;;) {
    const done = charterIn(host.text);
    if (done !== null) { early = done; break; }
    await snapshot(host.session, answers);
    if (answers === MOST_ANSWERS) break;
    const k = await ask(keeperPrompt(p, host.text, opened), { model: OTHER, cwd });
    usd += k.usd;
    const kept = json(k.text);
    const fresh = p.items.filter((i) => kept.open.includes(i.id) && !opened.includes(i.id)).slice(0, 2);
    const vague = p.items.filter((i) => kept.vague.includes(i.id) && !opened.includes(i.id) && !fresh.includes(i) && i.vague !== undefined);
    lines.push(`Claude: ${host.text}`);
    const reply = await ask(personPrompt(p, lines.join("\n\n"), [...fresh.map((i) => i.says), ...vague.map((i) => i.vague!)], knows, answers), { model: OTHER, cwd });
    usd += reply.usd;
    opened.push(...fresh.map((i) => i.id));
    knows.push(...fresh.map((i) => i.says));
    lines.push(`${p.name}: ${reply.text}`);
    answers++;
    appendFileSync(join(dir, "turns.jsonl"), JSON.stringify({ answer: answers, claude: host.text, questions: kept.questions, opened: fresh.map((i) => i.id), vague: vague.map((i) => i.id), why: kept.why, person: reply.text }) + "\n");
    host = await ask(reply.text, { model: HOST, cwd, ...told, resume: host.session });
    usd += host.usd;
  }
  // Where Claude never started, its last snapshot is the charter, and `started` says so.
  writeFileSync(join(dir, "result.json"), JSON.stringify({ person: p.name, arm, run, answers, started: early !== null, opened, usd }, null, 1) + "\n");
  writeFileSync(join(dir, "final.md"), (early ?? "(never started: see the last charter-NN.md)") + "\n");
  console.log(`${p.name}-${arm}-${run}: ${answers} answers, opened ${opened.length} of ${p.items.length}, $${usd.toFixed(2)}`);
}

const jobs = people.flatMap((p) => (["bare", "talk", "brief"] as const).flatMap((arm) => [1, 2].map((run) => ({ p, arm, run }))))
  .filter((j) => (onlyName === undefined || onlyName === "all" || j.p.name === onlyName) && (onlyArm === undefined ? j.arm !== "brief" : j.arm === onlyArm) && (onlyRun === undefined || j.run === Number(onlyRun)));
let next = 0;
await Promise.all([0, 1, 2].map(async () => { for (let j = jobs[next++]; j !== undefined; j = jobs[next++]) await talk(j.p, j.arm, j.run).catch((e: unknown) => { console.error(`${j!.p.name}-${j!.arm}-${j!.run} failed: ${String(e).slice(0, 400)}`); }); }));
