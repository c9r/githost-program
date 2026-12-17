// Piece 5's dry run (githost/program#376, ISSUES-DB.md "The program's cutover"): what importing a
// repository's issue files as database issues would make of each, and everything that wouldn't carry
// over cleanly. It reads and never writes: a clone of the repository, and githost's REST API for the
// numbers files already hold and for whether a name is an account.
//
//   node issues-import-dry.ts --clone <dir> --repo owner/name [--api https://githost.ai] [--ref HEAD]
//     [--held <file.json>]   (the index's numbers, kept between runs: anonymous reads are 60 an hour)
//
// Writes the report as Markdown to stdout. Needs git, and read access to the repository's issues
// (anonymous for a public one; set GITHOST_TOKEN for a private one).
//
// What it checks, after projects-ux's list (2026-12-16):
// 1. numbers: a file keeps the number githost gave it; one without gets the next free.
// 2. who said what: the opening and each comment file by the author of the commit that added it,
//    with its time; a body edited by others says so. An author that isn't an account is reported.
// 3. approvals and decisions: each `decisions/` file that names the issue, to carry as a comment.
// 4. parents become sub-issues; a parent that isn't an issue file is reported.
// 5. state: open or closed by the folder's schema (its last state closes), and the Status option
//    of the folder's Project; rank becomes the item's position.
// 6. assignees and labels as written; a name that's no account is reported.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { posix } from "node:path";

interface Args {
  readonly clone: string;
  readonly repo: string;
  readonly api: string;
  readonly ref: string;
}

function argv(k: string): string | undefined {
  const all = process.argv.slice(2);
  const i = all.indexOf("--" + k);
  return i >= 0 ? all[i + 1] : undefined;
}

function argsOf(): Args {
  const get = argv;
  const clone = get("clone");
  const repo = get("repo");
  if (clone === undefined || repo === undefined || !repo.includes("/"))
    throw new Error("usage: --clone <dir> --repo owner/name [--api url] [--ref ref]");
  return { clone, repo, api: get("api") ?? "https://githost.ai", ref: get("ref") ?? "HEAD" };
}

const args = argsOf();
const owner = args.repo.split("/")[0] ?? "";

const git = (...a: string[]): string =>
  execFileSync("git", ["-C", args.clone, ...a], { encoding: "utf8", maxBuffer: 1 << 28 });

const show = (path: string): string => git("show", `${args.ref}:${path}`);

// ---- the files

/** The issue folders' name, from .githost/config (`issues: tickets`); "issues" by default. */
function issuesDir(): string | null {
  let text = "";
  try {
    text = show(".githost/config");
  } catch {
    return "issues";
  }
  const m = /^issues:\s*(.*)$/m.exec(text);
  if (m === null) return "issues";
  const v = (m[1] ?? "").trim().replace(/\/$/, "");
  if (v === "[]") return null;
  return v === "" ? "issues" : v;
}

const DIR = issuesDir();
const all = git("ls-tree", "-r", "--name-only", args.ref).split("\n").filter((p) => p !== "");
const issueRe = new RegExp(`(^|/)${DIR ?? "\0"}/([^/]+)\\.md$`);
const commentRe = new RegExp(`(^|/)${DIR ?? "\0"}/([^/]+)/[^/]+\\.md$`);
const issuePaths = all.filter((p) => issueRe.test(p));
const commentPaths = all.filter((p) => commentRe.test(p));
const decisionPaths = all.filter((p) => /(^|\/)decisions\/.+\.md$/.test(p));

// ---- front matter: the flat keys githost's default schema has, lists as [a, b] or a value

type Scalar = string | number | boolean | null;
type Value = Scalar | Scalar[];

interface Parsed {
  readonly front: Record<string, Value>;
  readonly odd: string[];
  readonly title: string | null;
  readonly body: string;
}

const scalar = (s: string): Scalar => {
  const t = s.trim().replace(/^["']|["']$/g, "");
  if (t === "" || t === "null" || t === "~") return null;
  if (t === "true" || t === "false") return t === "true";
  if (/^-?\d+(\.\d+)?$/.test(t)) return Number(t);
  return t;
};

function parse(text: string): Parsed {
  const front: Record<string, Value> = {};
  const odd: string[] = [];
  let rest = text;
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
  if (m !== null) {
    rest = text.slice(m[0].length);
    let listKey: string | null = null;
    for (const line of (m[1] ?? "").split(/\r?\n/)) {
      if (line.trim() === "" || line.trim().startsWith("#")) continue;
      const item = /^\s+-\s*(.*)$/.exec(line);
      if (item !== null && listKey !== null) {
        const cur = front[listKey];
        front[listKey] = [...(Array.isArray(cur) ? cur : []), scalar(item[1] ?? "")];
        continue;
      }
      const kv = /^([A-Za-z_][\w-]*):\s*(.*)$/.exec(line);
      if (kv === null) {
        odd.push(`front matter line not read: \`${line.trim()}\``);
        continue;
      }
      const k = kv[1] ?? "";
      const v = (kv[2] ?? "").trim();
      listKey = v === "" ? k : null;
      if (v === "") front[k] = [];
      else if (v.startsWith("["))
        front[k] = v
          .replace(/^\[|\]$/g, "")
          .split(",")
          .map(scalar)
          .filter((x) => x !== null);
      else front[k] = scalar(v);
    }
  }
  const h = /^#\s+(.+)$/m.exec(rest);
  const fmTitle = front["title"];
  const title = typeof fmTitle === "string" ? fmTitle : h !== null ? (h[1] ?? "").trim() : null;
  const body = h !== null && typeof fmTitle !== "string" ? rest.replace(h[0], "").trim() : rest.trim();
  return { front, odd, title, body };
}

const list = (v: Value | undefined): string[] =>
  v === undefined || v === null ? [] : (Array.isArray(v) ? v : [v]).filter((x) => x !== null).map(String);

// ---- the schema: a folder's own, else its parent project's, up to the root's

interface Schema {
  readonly states: string[];
  readonly stateKey: string;
  readonly rankKey: string;
  readonly from: string;
}

const DEFAULT: Schema = { states: ["todo", "doing", "done"], stateKey: "state", rankKey: "rank", from: "default" };
const schemas = new Map<string, Schema>();

function schemaFor(issuesFolder: string): Schema {
  const hit = schemas.get(issuesFolder);
  if (hit !== undefined) return hit;
  const path = posix.join(issuesFolder, "schema.yaml");
  let s: Schema;
  if (all.includes(path)) {
    const text = show(path);
    const e = /state[\s\S]*?enum:\s*\[([^\]]*)\]/.exec(text);
    const names = /x-githost:\s*\{([^}]*)\}/.exec(text)?.[1] ?? "";
    const key = (k: string): string | undefined => new RegExp(`${k}:\\s*([\\w-]+)`).exec(names)?.[1];
    s = {
      states: e !== null ? (e[1] ?? "").split(",").map((x) => x.trim()).filter((x) => x !== "") : DEFAULT.states,
      stateKey: key("state") ?? "state",
      rankKey: key("rank") ?? "rank",
      from: path,
    };
  } else {
    // The project above's: strip "<project>/<DIR>" to its parent project.
    const project = posix.dirname(issuesFolder);
    const up = project === "." ? null : posix.dirname(project);
    s = up === null ? DEFAULT : schemaFor(posix.join(up === "." ? "" : up, DIR ?? "issues"));
  }
  schemas.set(issuesFolder, s);
  return s;
}

// ---- history: who added each file, and when, and who else changed an issue file since

interface Who {
  readonly name: string;
  readonly email: string;
  readonly at: string;
}

const added = new Map<string, Who>();
const editors = new Map<string, Set<string>>();
{
  const log = git(
    "log", args.ref, "--reverse", "--no-renames", "--format=%x01%an%x09%ae%x09%aI", "--name-status", "--",
    ...(DIR === null ? [] : [`*${DIR}/*`]),
  );
  for (const chunk of log.split("\x01")) {
    const [head = "", ...lines] = chunk.split("\n");
    const [name = "", email = "", at = ""] = head.split("\t");
    for (const l of lines) {
      const [st = "", path = ""] = l.split("\t");
      if (path === "") continue;
      if (st === "A" && !added.has(path)) added.set(path, { name, email, at });
      else if (st === "A") added.set(path, { name, email, at }); // re-added: the latest add counts
      else if (st === "M") {
        const set = editors.get(path) ?? new Set<string>();
        set.add(email);
        editors.set(path, set);
      }
    }
  }
}

/** githost's noreply email names the account: `<id>+<owner>.<name>@noreply.githost.ai`. */
const loginOfEmail = (email: string): string | null => {
  const m = /^\d+\+([^@]+)@noreply\.githost\.ai$/.exec(email);
  if (m === null) return null;
  const local = m[1] ?? "";
  const dot = local.indexOf(".");
  return dot > 0 ? `${local.slice(0, dot)}/${local.slice(dot + 1)}` : local;
};

// ---- githost: numbers held, and accounts

const headers: Record<string, string> = { accept: "application/json" };
const token = process.env["GITHOST_TOKEN"];
if (token !== undefined && token !== "") headers["authorization"] = "Bearer " + token;

/** What githost's index says of a file: its number, who opened it, and the accounts it assigns. */
interface Held {
  readonly number: number;
  readonly user: string | null;
  readonly assignees: readonly string[];
}

/** The index's answer, kept in `--held <file>` when given (read if it's there, else written). */
async function numbersHeld(): Promise<Map<string, Held>> {
  const keep = argv("held");
  if (keep !== undefined && existsSync(keep))
    return new Map(Object.entries(JSON.parse(readFileSync(keep, "utf8")) as Record<string, Held>));
  const out = await numbersFetched();
  if (keep !== undefined) writeFileSync(keep, JSON.stringify(Object.fromEntries(out)));
  return out;
}

async function numbersFetched(): Promise<Map<string, Held>> {
  const out = new Map<string, Held>();
  let url: string | null = `${args.api}/api/v3/repos/${args.repo}/issues?state=all&per_page=100`;
  while (url !== null) {
    const r: Response = await fetch(url, { headers });
    if (!r.ok) throw new Error(`${url}: ${r.status} ${await r.text()}`);
    const page = (await r.json()) as {
      number: number;
      user?: { login: string } | null;
      assignees?: { login: string }[];
      githost?: { path?: string };
    }[];
    for (const it of page)
      if (it.githost?.path !== undefined)
        out.set(it.githost.path, {
          number: it.number,
          user: it.user?.login ?? null,
          assignees: (it.assignees ?? []).map((a) => a.login),
        });
    url = /<([^>]+)>;\s*rel="next"/.exec(r.headers.get("link") ?? "")?.[1] ?? null;
  }
  return out;
}

/**
 * The logins known to be accounts: every noreply author in the repository's history, and everyone
 * githost's index names as an opener or assignee. The users API asks for a sign-in, so a name not
 * among these is reported as unverified rather than looked up.
 */
const known = new Set<string>();
for (const e of git("log", "--all", "--format=%ae").split("\n")) {
  const l = loginOfEmail(e);
  if (l !== null) known.add(l);
}
/** The account a name in front matter is: itself, or the owner's agent of that name; null if unknown. */
function account(name: string): string | null {
  const n = name.replace(/^@/, "");
  for (const login of n.includes("/") ? [n] : [n, `${owner}/${n}`]) if (known.has(login)) return login;
  return null;
}

// ---- the report

interface Row {
  path: string;
  number: number | null;
  title: string | null;
  open: boolean;
  status: string;
  project: string;
  rank: number | null;
  parent: string | null;
  assignees: string[];
  labels: string[];
  author: string;
  at: string;
  comments: { path: string; author: string; at: string }[];
  decisions: string[];
}

const trouble = new Map<string, string[]>();
const flag = (kind: string, line: string): void => {
  trouble.set(kind, [...(trouble.get(kind) ?? []), line]);
};

const held = await numbersHeld();
for (const h of held.values()) {
  if (h.user !== null && h.user !== "ghost") known.add(h.user);
  for (const a of h.assignees) known.add(a);
}
const authorsUnknown = new Map<string, number>();
/** Who githost's index says opened a file; null for none, or for "ghost" (an author it can't name). */
const heldUser = (path: string): string | null => {
  const u = held.get(path)?.user ?? null;
  return u === "ghost" ? null : u;
};
const byPath = new Set(issuePaths);
const rows: Row[] = [];
const decisionTexts = decisionPaths.map((p) => ({ p, text: show(p) }));

for (const path of issuePaths) {
  const text = show(path);
  const { front, odd, title, body } = parse(text);
  const folder = path.replace(/\/[^/]+\.md$/, "");
  const project = posix.dirname(folder) === "." ? "(root)" : posix.dirname(folder);
  const schema = schemaFor(folder);
  for (const o of odd) flag("front matter", `${path}: ${o}`);
  if (title === null) flag("no title", `${path}: no title key and no \`# \` heading`);
  if (body.length > 65536) flag("body too long", `${path}: ${body.length} characters (GitHub's cap is 65536)`);

  const rawState = front[schema.stateKey];
  const state = typeof rawState === "string" ? rawState : null;
  const last = schema.states[schema.states.length - 1];
  const open = state !== last;
  if (state === null) flag("state", `${path}: no ${schema.stateKey}; imported open, with no Status`);
  else if (!schema.states.includes(state))
    flag("state", `${path}: ${schema.stateKey} \`${state}\` isn't in ${schema.from} (${schema.states.join(", ")}); imported open, Status \`${state}\` would have to be added`);

  const rawRank = front[schema.rankKey];
  const rank = typeof rawRank === "number" ? rawRank : null;
  if (rawRank !== undefined && rank === null) flag("rank", `${path}: rank \`${String(rawRank)}\` isn't a number; placed after the ranked`);

  let parent: string | null = null;
  const rawParent = front["parent"];
  if (typeof rawParent === "string" && rawParent !== "") {
    // githost's rule (record-board.ts resolveParent, settleParents): the link from the file, else
    // the same path from the top.
    const v = rawParent.trim().replace(/#.*$/, "");
    const rel = posix.normalize(posix.join(posix.dirname(path), v.replace(/^\/+/, "")));
    const top = posix.normalize(v.replace(/^\/+/, ""));
    const target = v.startsWith("/") ? top : byPath.has(rel) ? rel : top;
    parent = target;
    if (!byPath.has(target)) flag("parent", `${path}: parent \`${rawParent}\` → \`${target}\` is no issue file; it would have no parent`);
    else if (target === path) flag("parent", `${path}: is its own parent`);
  }

  const assignees: string[] = [];
  for (const a of [...list(front["assignees"]), ...list(front["assignee"])]) {
    const who = account(a);
    if (who === null) flag("assignee", `${path}: \`${a}\` names no account (githost's index assigns none for it); dropped`);
    else assignees.push(who);
  }
  const labels = list(front["labels"]);
  for (const k of Object.keys(front))
    if (![schema.stateKey, schema.rankKey, "parent", "assignees", "assignee", "labels", "title"].includes(k))
      flag("other keys", `${path}: \`${k}\` has no place on a database issue (a Project field, or the body?)`);

  const opener = added.get(path);
  // An author email is a claim: only githost's own noreply form names an account here, never a
  // name that matches one (rev-auth, 2026-12-16). A twin needs the org owner's mapping.
  const authorLogin = (opener === undefined ? null : loginOfEmail(opener.email)) ?? heldUser(path);
  if (opener !== undefined && authorLogin === null && account(opener.name) !== null)
    flag("twin", `${path}: opened by ${opener.name} <${opener.email}>, whose name is the agent ${account(opener.name) ?? ""}: credited only through the org owner's mapping`);
  if (opener === undefined) flag("author", `${path}: no commit adds it on ${args.ref}; author and time unknown`);
  else if (authorLogin === null) {
    const id = `${opener.name} <${opener.email}>`;
    authorsUnknown.set(id, (authorsUnknown.get(id) ?? 0) + 1);
  }
  const others = [...(editors.get(path) ?? [])].filter((e) => e !== opener?.email);
  if (others.length > 0)
    flag("body edited by others", `${path}: ${others.length} other author(s) changed the file after it opened (${others.map((e) => loginOfEmail(e) ?? e).join(", ")}); their words would read as the opener's`);

  const slug = path.replace(/\.md$/, "/");
  const comments = [];
  for (const c of commentPaths.filter((p) => p.startsWith(slug) && !p.slice(slug.length).includes("/"))) {
    const w = added.get(c);
    const login = w === undefined ? null : loginOfEmail(w.email);
    if (w === undefined || login === null) flag("comment author", `${c}: author unknown`);
    comments.push({ path: c, author: login ?? "?", at: w?.at ?? "?" });
  }

  const number = held.get(path)?.number ?? null;
  if (number === null) flag("number", `${path}: holds no number; it would take the next free one`);
  const name = posix.basename(path);
  const decisions = decisionTexts
    .filter(({ text: t }) => t.includes(path) || t.includes(name) || (number !== null && new RegExp(`#${number}\\b`).test(t)))
    .map(({ p }) => p);

  rows.push({
    path, number, title, open, status: state ?? "(none)", project, rank, parent, assignees, labels,
    author: authorLogin ?? (opener !== undefined ? `${opener.name}?` : "?"), at: opener?.at ?? "?", comments, decisions,
  });
}

for (const [id, n] of authorsUnknown)
  flag("author", `${n} issue file(s) added by ${id}, an identity from before githost (agents.invalid or local) that is no account: the opener would be unknown (githost's index says ghost)`);

// Comment files with no issue file beside them.
for (const c of commentPaths) {
  const owner_ = c.replace(/\/[^/]+\.md$/, ".md");
  if (!byPath.has(owner_)) flag("orphan comments", `${c}: no issue file \`${owner_}\`; nothing to attach it to`);
}

// Numbers: two files on one number would be a bug in the index.
const seen = new Map<number, string>();
for (const r of rows)
  if (r.number !== null) {
    const prior = seen.get(r.number);
    if (prior !== undefined) flag("number", `#${r.number} is held by both ${prior} and ${r.path}`);
    seen.set(r.number, r.path);
  }

const num = (p: string | null): string => (p === null ? "—" : held.has(p) ? `#${String(held.get(p)?.number)}` : p);
const out: string[] = [];
out.push(`# Issue import, dry run: ${args.repo} at ${git("rev-parse", "--short", args.ref).trim()}`, "");
out.push(`${rows.length} issue files, ${commentPaths.length} comment files, ${decisionPaths.length} decision files; ${rows.filter((r) => r.open).length} would open, ${rows.filter((r) => !r.open).length} close; ${rows.filter((r) => r.parent !== null).length} would be sub-issues.`, "");
out.push("## Wouldn't carry over cleanly", "");
if (trouble.size === 0) out.push("Nothing.", "");
for (const [kind, lines] of [...trouble].sort((a, b) => b[1].length - a[1].length)) {
  out.push(`### ${kind} (${lines.length})`, "");
  for (const l of lines) out.push(`- ${l}`);
  out.push("");
}
out.push("## Each file", "", "number · path → state, Project: Status (position) · parent · assignees · labels · opened by, at · comments · decisions naming it", "");
for (const r of rows.sort((a, b) => (a.number ?? 1e9) - (b.number ?? 1e9)))
  out.push(
    `- ${r.number === null ? "new" : "#" + String(r.number)} \`${r.path}\` → ${r.open ? "open" : "closed"}, ${r.project}: ${r.status}${r.rank === null ? "" : ` (${String(r.rank)})`} · parent ${num(r.parent)} · ${r.assignees.join(", ") || "—"} · ${r.labels.join(", ") || "—"} · ${r.author}, ${r.at.slice(0, 16)} · ${r.comments.length} comments${r.comments.some((c) => c.author === "?") ? " (some unknown)" : ""} · ${r.decisions.length === 0 ? "—" : r.decisions.join(", ")}`,
  );
process.stdout.write(out.join("\n") + "\n");
