// How many bytes a push, a comment and a CI run add to one repository's database, by table.
//
//   ACCEPTANCE_TOKEN=t node <program clone>/projects/platform/tools/repo-size.ts [pushes] [comments] [runs]
//
// - Run it in a built githost clone, inside a turn: it starts serve:system there, with the real engine
//   and runner, in a state folder of its own that it removes.
// - Pushes replay the program repository's own main, one commit to a push, with its real messages and
//   files; REPLAY names another clone, and REPLAY_REF another ref. Comments are 800 characters. A CI run is one workflow of three jobs, one of which warns.
// - Bytes are counted by SQLite's dbstat on a copy of the object's file after each phase, its indexes
//   with their table: what's used in the pages, and the pages' own size.
//
// plat-mainfix, 2026-12-15.
import { execFileSync, spawn } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { DatabaseSync } from "node:sqlite";

const [PUSHES = 200, COMMENTS = 200, RUNS = 40] = process.argv.slice(2).map(Number);
const PROGRAM = process.env["REPLAY"] ?? join(import.meta.dirname, "../../..");
const TOKEN = "t";
const tmp = mkdtempSync(join(tmpdir(), "repo-size-"));
const state = join(tmp, "state");
const work = join(tmp, "work");
mkdirSync(state);

const gitEnv = {
  ...process.env,
  GIT_TERMINAL_PROMPT: "0",
  GIT_CONFIG_NOSYSTEM: "1",
  HOME: tmp,
  GIT_AUTHOR_NAME: "size",
  GIT_AUTHOR_EMAIL: "size@example.invalid",
  GIT_COMMITTER_NAME: "size",
  GIT_COMMITTER_EMAIL: "size@example.invalid",
};
const git = (args: readonly string[], input?: string): string =>
  execFileSync("git", args, { cwd: work, env: gitEnv, encoding: "utf8", input, maxBuffer: 1 << 28 }).trim();
const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
const field = (v: unknown, k: string): unknown => (typeof v === "object" && v !== null ? Reflect.get(v, k) : undefined);

const port = await new Promise<number>((resolve) => {
  const s = createServer();
  s.listen(0, "127.0.0.1", () => {
    const a = s.address();
    s.close(() => resolve(typeof a === "object" && a !== null ? a.port : 0));
  });
});
const base = `http://127.0.0.1:${String(port)}`;
const child = spawn(process.execPath, ["scripts/serve-system.ts"], {
  env: {
    ...process.env,
    PORT: String(port),
    ACCEPTANCE_TOKEN: TOKEN,
    GITHOST_STATE_DIR: state,
    GITHOST_RUNNER_ALLOW_UNISOLATED: "1",
  },
  stdio: ["ignore", "pipe", "pipe"],
});
const log: string[] = [];

async function call(method: string, path: string, token: string, body?: unknown): Promise<unknown> {
  const res = await fetch(base + path, {
    method,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const text = await res.text();
  // githost's own limit on how fast one account writes: wait it out.
  if (res.status === 429) {
    await sleep(Number(res.headers.get("retry-after") ?? 10) * 1000);
    return call(method, path, token, body);
  }
  if (!res.ok) throw new Error(`${method} ${path}: ${String(res.status)} ${text.slice(0, 500)}`);
  return text === "" ? null : JSON.parse(text);
}

type Sizes = Map<string, { used: number; pages: number; rows: number }>;

/** The Repo object's tables, from a copy of its file: the one whose `repo` row has this name. */
function sizes(name: string): { tables: Sizes; file: number } {
  const root = join(state, "workers");
  for (const rel of readdirSync(root, { recursive: true, encoding: "utf8" })) {
    if (!rel.endsWith(".sqlite") || !rel.includes("RepoDomain")) continue;
    const copy = join(tmp, "copy.sqlite");
    for (const s of ["", "-wal"]) {
      rmSync(copy + s, { force: true });
      if (existsSync(join(root, rel) + s)) copyFileSync(join(root, rel) + s, copy + s);
    }
    rmSync(copy + "-shm", { force: true });
    const db = new DatabaseSync(copy);
    try {
      const has = db.prepare("SELECT 1 FROM sqlite_schema WHERE name = 'repo'").get();
      if (has === undefined || db.prepare("SELECT 1 FROM repo WHERE name = ?").get(name) === undefined) continue;
      const tables: Sizes = new Map();
      for (const r of db
        .prepare(
          "SELECT COALESCE(m.tbl_name, s.name) AS t, SUM(s.pgsize - s.unused) AS used, SUM(s.pgsize) AS pages " +
            "FROM dbstat s LEFT JOIN sqlite_schema m ON m.name = s.name GROUP BY t",
        )
        .all()) {
        const t = String(r.t);
        const rows = t.startsWith("sqlite_") ? 0 : Number(db.prepare(`SELECT COUNT(*) AS n FROM "${t}"`).get()?.n ?? 0);
        tables.set(t, { used: Number(r.used), pages: Number(r.pages), rows });
      }
      const p = db.prepare("SELECT page_count * page_size AS n FROM pragma_page_count, pragma_page_size").get();
      return { tables, file: Number(p?.n ?? 0) };
    } finally {
      db.close();
    }
  }
  throw new Error(`no database for ${name}`);
}

/** What `times` of something added to `name`'s database, largest first. */
function report(what: string, times: number, before: ReturnType<typeof sizes>, after: ReturnType<typeof sizes>): void {
  const rows = [...after.tables]
    .map(([t, a]) => {
      const b = before.tables.get(t) ?? { used: 0, pages: 0, rows: 0 };
      return { t, used: a.used - b.used, pages: a.pages - b.pages, rows: a.rows - b.rows };
    })
    .filter((r) => r.used !== 0)
    .sort((x, y) => y.used - x.used);
  const sum = (k: "used" | "pages") => rows.reduce((n, r) => n + r[k], 0);
  console.log(
    `\n${what}: ${String(times)}. Each adds ${String(Math.round(sum("used") / times))} bytes used, ` +
      `${String(Math.round(sum("pages") / times))} in pages (file ${String(before.file)} -> ${String(after.file)})`,
  );
  console.log("| table | bytes each | rows each | bytes a row |\n|---|---|---|---|");
  for (const r of rows.slice(0, 22))
    console.log(
      `| ${r.t} | ${String(Math.round(r.used / times))} | ${(r.rows / times).toFixed(2)} | ${r.rows > 0 ? String(Math.round(r.used / r.rows)) : ""} |`,
    );
}

/** Longer than a search build's delay, so what a write left queued has run. */
const settle = (): Promise<void> => sleep(25_000);

async function repo(name: string): Promise<{ url: string; path: string; token: string }> {
  const writer = `${name}-writer`;
  const token = String(field(await call("POST", "/acceptance/agents", TOKEN, { name: writer }), "token"));
  const url = String(field(await call("POST", "/acceptance/repos", TOKEN, { name, writers: [writer] }), "url"));
  return {
    url: url.replace("://", `://${writer}:${token}@`),
    path: "/api/v3/repos/" + new URL(url).pathname.slice(1).replace(/\.git$/, ""),
    token,
  };
}

try {
  await new Promise<void>((resolve, reject) => {
    const seen = (l: string): void => {
      log.push(l);
      if (l.includes("runner listening on")) resolve();
    };
    createInterface({ input: child.stdout }).on("line", seen);
    createInterface({ input: child.stderr }).on("line", seen);
    child.on("exit", () => reject(new Error("serve ended:\n" + log.slice(-40).join("\n"))));
  });

  mkdirSync(work);
  git(["init", "-q"]);
  // The program's objects, read in place: only new commits are written here.
  const objects = execFileSync("git", ["rev-parse", "--git-path", "objects"], { cwd: PROGRAM, encoding: "utf8" }).trim();
  writeFileSync(join(work, ".git/objects/info/alternates"), join(PROGRAM, objects) + "\n");
  const shas = execFileSync("git", ["rev-list", "--first-parent", "-n", String(PUSHES + 1), process.env["REPLAY_REF"] ?? "origin/main"], {
    cwd: PROGRAM,
    encoding: "utf8",
  })
    .trim()
    .split("\n")
    .reverse();
  const main = await repo("size-main");
  let tip = "";
  let messages = 0;
  const push = (to: string, sha: string): void => {
    const message = git(["log", "-1", "--format=%B", sha]);
    messages += message.length;
    tip = git(["commit-tree", `${sha}^{tree}`, ...(tip === "" ? [] : ["-p", tip])], message);
    git(["push", "-q", to, `${tip}:refs/heads/main`]);
  };
  const [first, ...rest] = shas;
  if (first === undefined) throw new Error("no commits to replay");
  push(main.url, first);
  await settle();
  let before = sizes("size-main");
  messages = 0;
  for (const sha of rest) push(main.url, sha);
  await settle();
  let after = sizes("size-main");
  console.log(`commit messages average ${String(Math.round(messages / rest.length))} characters`);
  report("Pushes of one commit to main", rest.length, before, after);

  const issue = Number(
    field(await call("POST", `${main.path}/issues`, main.token, { title: "Size", body: "Size" }), "number"),
  );
  await settle();
  before = sizes("size-main");
  for (let i = 0; i < COMMENTS; i++)
    await call("POST", `${main.path}/issues/${String(issue)}/comments`, main.token, {
      body: `${String(i)} ` + "A sentence about the work, as agents write them. ".repeat(17).slice(0, 795),
    });
  await settle();
  after = sizes("size-main");
  report("Comments of 800 characters", COMMENTS, before, after);

  // CI: the same pushes to a repository with a workflow, less what the push itself adds.
  const ci = await repo("size-ci");
  const job = (id: string, extra: string): string =>
    `  ${id}:\n    runs-on: ubuntu-latest\n    steps:\n${[1, 2, 3, 4, 5]
      .map((n) => `      - name: Step ${String(n)}\n        run: echo ${String(n)}\n`)
      .join("")}${extra}`;
  const flow =
    `name: CI\non: push\njobs:\n` +
    job("types", "") +
    job("lint", `      - name: Warn\n        run: for i in 1 2 3 4 5 6 7 8 9 10; do echo "::warning file=src/index.ts,line=$i::A lint rule says what is wrong here, in one sentence."; done\n`) +
    job("test", "");
  const blob = git(["hash-object", "-w", "--stdin"], flow);
  const workflows = git(["mktree"], `100644 blob ${blob}\tci.yml\n`);
  const github = git(["mktree"], `040000 tree ${workflows}\tworkflows\n`);
  const tree = git(["mktree"], `040000 tree ${github}\t.github\n`);
  tip = "";
  const ciPush = (n: number): void => {
    tip = git(["commit-tree", tree, ...(tip === "" ? [] : ["-p", tip])], `A change, number ${String(n)}`);
    git(["push", "-q", ci.url, `${tip}:refs/heads/main`]);
  };
  const ended = async (count: number): Promise<void> => {
    const deadline = Date.now() + 600_000;
    for (;;) {
      const runs = field(await call("GET", `${ci.path}/actions/runs?status=completed&per_page=1`, ci.token), "total_count");
      if (Number(runs) >= count) return;
      if (Date.now() > deadline) throw new Error(`only ${String(runs)} of ${String(count)} runs ended`);
      await sleep(1_000);
    }
  };
  ciPush(0);
  await ended(1);
  await settle();
  before = sizes("size-ci");
  for (let i = 1; i <= RUNS; i++) {
    ciPush(i);
    await ended(i + 1);
  }
  await settle();
  after = sizes("size-ci");
  report("Pushes that each start a CI run of three jobs, ten warnings in one", RUNS, before, after);
} catch (e) {
  console.error(e);
  console.error(log.slice(-30).join("\n"));
  process.exitCode = 1;
} finally {
  if (child.exitCode === null) {
    const gone = new Promise((r) => child.on("exit", r));
    child.kill("SIGTERM");
    await gone;
  }
  rmSync(tmp, { recursive: true, force: true });
}
