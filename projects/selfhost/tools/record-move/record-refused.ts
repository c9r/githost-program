// Does a refused push leave anything a visitor can get? Pushes a commit the record's own rule turns
// away (a machine's home path), alone and then beside a branch that's accepted, and looks for it
// signed out: by its SHA, and as an object in a plain clone, which gets the stored packs whole.
//
//   node record-refused.ts BASE OWNER/REPO WORK
//
// A rehearsal's only: BASE is a local address, and it pushes with that instance's own owner token
// ($GITHOST_SECRETS_DIR/githost.ai-owner.env). It leaves one branch, which it deletes.
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const [base = "", repo = "", workArg = ""] = process.argv.slice(2);
if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(base) || repo === "" || workArg === "" || process.env.GITHOST_SECRETS_DIR === undefined) {
  console.error("usage: GITHOST_SECRETS_DIR=DIR node record-refused.ts http://127.0.0.1:PORT OWNER/REPO WORK");
  process.exit(2);
}
const work = resolve(workArg);
const secrets = process.env.GITHOST_SECRETS_DIR;
const owner = readFileSync(join(secrets, "githost.ai-owner.env"), "utf8").split("\n").find((l) => l.startsWith("OWNER_TOKEN="))?.slice("OWNER_TOKEN=".length).trim() ?? "";
const cfg = join(secrets, "record-refused.gitconfig");
const url = `${base}/${repo}.git`;
const git = (config: string, minutes: number, ...a: string[]): { code: number; out: string } => {
  const r = spawnSync("git", a, {
    encoding: "utf8",
    timeout: minutes * 60_000,
    env: { ...process.env, GIT_CONFIG_GLOBAL: config, GIT_TERMINAL_PROMPT: "0", GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@test.invalid", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@test.invalid" },
  });
  return { code: r.status ?? 1, out: `${r.stdout}${r.stderr}`.trim() };
};
const must = (r: { code: number; out: string }): string => {
  if (r.code !== 0) throw new Error(r.out);
  return r.out;
};

rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });
let bad = 0;
const say = (ok: boolean, what: string): void => {
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${what}`);
};
const stamp = Date.now().toString(36);
const good = `refused-beside-${stamp}`;
try {
  writeFileSync(cfg, `[http "${base}/"]\n\textraHeader = Authorization: Basic ${Buffer.from(`x:${owner}`).toString("base64")}\n`, { mode: 0o600 });
  const made: { how: string; sha: string; blob: string }[] = [];
  let accepted = "";
  for (const how of ["alone", "beside"]) {
    const c = join(work, how);
    must(git(cfg, 1, "init", "-q", "-b", "x", c));
    if (how === "beside") {
      writeFileSync(join(c, "fine.txt"), `fine ${stamp}\n`);
      must(git(cfg, 1, "-C", c, "add", "-A"));
      must(git(cfg, 1, "-C", c, "commit", "-q", "-m", "fine"));
      accepted = must(git(cfg, 1, "-C", c, "rev-parse", "HEAD"));
    }
    // In pieces, so this file passes the rule itself.
    writeFileSync(join(c, "note.txt"), `made up, ${how} ${stamp}: ${["", "Users", "nobody", "notes"].join("/")}\n`);
    must(git(cfg, 1, "-C", c, "add", "-A"));
    must(git(cfg, 1, "-C", c, "commit", "-q", "-m", `names a home, ${how}`));
    const sha = must(git(cfg, 1, "-C", c, "rev-parse", "HEAD"));
    const refs = how === "beside" ? [`${accepted}:refs/heads/${good}`] : [];
    const r = git(cfg, 5, "-C", c, "push", "--porcelain", url, ...refs, `${sha}:refs/heads/refused-${how}-${stamp}`);
    const line = (b: string): string => r.out.split("\n").find((l) => l.includes(`refs/heads/${b}`)) ?? "";
    say(line(`refused-${how}-${stamp}`).startsWith("!"), `${how}: the push is refused: ${line(`refused-${how}-${stamp}`).slice(0, 160)}`);
    if (how === "beside") say(line(good).startsWith("*"), `${how}: the branch beside it is accepted: ${line(good).slice(0, 160)}`);
    made.push({ how, sha, blob: must(git(cfg, 1, "-C", c, "rev-parse", "HEAD:note.txt")) });
  }
  const whole = join(work, "whole");
  must(git("/dev/null", 10, "clone", "-q", "--bare", url, whole));
  // The look itself works: the accepted commit is found in both ways.
  say(git("/dev/null", 1, "-C", whole, "cat-file", "-e", accepted).code === 0, "control: the clone holds the accepted commit");
  say((await fetch(`${base}/api/v3/repos/${repo}/commits/${accepted}`)).status === 200, "control: the API has the accepted commit");
  for (const m of made) {
    for (const [what, id] of [["commit", m.sha], ["file", m.blob]] as const)
      say(git("/dev/null", 1, "-C", whole, "cat-file", "-e", id).code !== 0, `${m.how}: a plain signed-out clone doesn't hold the refused ${what}`);
    const api = await fetch(`${base}/api/v3/repos/${repo}/commits/${m.sha}`);
    say(api.status !== 200, `${m.how}: the API, signed out, answers ${String(api.status)} for the refused commit`);
    const page = await fetch(`${base}/${repo}/commit/${m.sha}`, { redirect: "manual" });
    say(page.status !== 200, `${m.how}: the web page answers ${String(page.status)}`);
  }
  git(cfg, 2, "-C", join(work, "beside"), "push", "-q", url, `:refs/heads/${good}`);
} finally {
  rmSync(cfg, { force: true });
  rmSync(join(work, "whole"), { recursive: true, force: true });
}
process.exit(bad === 0 ? 0 : 1);
