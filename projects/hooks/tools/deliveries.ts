// How githost's plugin reached a session, from its Claude Code transcript (githost#96).
//
//   node projects/hooks/tools/deliveries.ts <transcript.jsonl> [more.jsonl ...]
//
// Per hour (UTC), from the transcript alone:
// - deliveries: messages the plugin submitted ("githost delivery …"), each one enqueued;
// - started:    of those, the ones enqueued while the session was idle, so each started a turn;
// - beside:     summaries that went in beside a prompt that was starting anyway (the inbox, #96);
// - subjects:   subject and message lines those carried.
//
// "Idle" is read from the transcript: the last assistant message ended its turn (stop_reason
// end_turn) and nothing came after it. A transcript from githost's `transcript` tool (save: true) or
// ~/.claude/projects/<folder>/<session>.jsonl both work. hooks-inbox, 2026-12-17.

import { readFileSync } from "node:fs";

interface Hour {
  deliveries: number;
  started: number;
  beside: number;
  subjects: number;
}

type Obj = Record<string, unknown>;
const isObj = (x: unknown): x is Obj =>
  typeof x === "object" && x !== null && !Array.isArray(x);

const DELIVERY = /githost delivery [0-9a-f]{8,}/;
const BESIDE = "The githost plugin, with what piled up";

/** The lines of a delivery that name a subject or a message. */
const subjectsIn = (text: string): number =>
  text.split("\n").filter((l) => l.startsWith("- ") && !l.startsWith("- and ")).length;

/**
 * The prompt text a user entry carries: its string content, or its text blocks. Never a tool's result,
 * which can quote anything (reading the plugin's own code, say).
 */
function promptTextsOf(message: unknown): string[] {
  if (!isObj(message)) return [];
  const c = message.content;
  if (typeof c === "string") return [c];
  if (!Array.isArray(c)) return [];
  return c.flatMap((b) =>
    isObj(b) && b.type === "text" && typeof b.text === "string" ? [b.text] : [],
  );
}

const hours = new Map<string, Hour>();
const hourOf = (at: string): Hour => {
  const key = at.slice(0, 13) + ":00Z";
  let h = hours.get(key);
  if (h === undefined) {
    h = { deliveries: 0, started: 0, beside: 0, subjects: 0 };
    hours.set(key, h);
  }
  return h;
};

for (const path of process.argv.slice(2)) {
  let idle = true;
  const seenBeside = new Set<string>();
  for (const raw of readFileSync(path, "utf8").split("\n")) {
    if (raw.trim() === "") continue;
    let o: unknown;
    try {
      o = JSON.parse(raw);
    } catch {
      continue;
    }
    if (!isObj(o)) continue;
    const at = typeof o.timestamp === "string" ? o.timestamp : undefined;
    if (o.type === "queue-operation" && o.operation === "enqueue" && at !== undefined) {
      const text = typeof o.content === "string" ? o.content : "";
      if (DELIVERY.test(text) && !text.startsWith(BESIDE)) {
        const h = hourOf(at);
        h.deliveries++;
        h.subjects += subjectsIn(text);
        if (idle) h.started++;
      }
      continue;
    }
    if (o.type === "assistant" && isObj(o.message)) {
      const content = Array.isArray(o.message.content) ? o.message.content : [];
      const usesTools = content.some((c) => isObj(c) && c.type === "tool_use");
      idle = o.message.stop_reason === "end_turn" && !usesTools;
      continue;
    }
    if (o.type === "user") {
      idle = false;
      // A summary that went in beside a prompt: counted once, by its delivery ids.
      for (const t of promptTextsOf(o.message)) {
        const i = t.indexOf(BESIDE);
        if (i < 0 || at === undefined) continue;
        const piece = t.slice(i);
        const id = piece.match(DELIVERY)?.[0] ?? piece.slice(0, 200);
        if (seenBeside.has(id)) continue;
        seenBeside.add(id);
        const h = hourOf(at);
        h.beside++;
        h.subjects += subjectsIn(piece);
      }
    }
  }
}

const rows = [...hours.entries()].toSorted(([a], [b]) => a.localeCompare(b));
console.log("hour (UTC)            deliveries  started  beside  subjects");
for (const [hour, h] of rows)
  console.log(
    `${hour.padEnd(22)}${String(h.deliveries).padStart(10)}${String(h.started).padStart(9)}${String(h.beside).padStart(8)}${String(h.subjects).padStart(10)}`,
  );
