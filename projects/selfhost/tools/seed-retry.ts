// The record's seed, cut off and run again, on a local serve after the rehearsed sitting:
//   node seed-retry.ts <githost checkout> <program clone>
// 1. main alone: the pass is killed partway through its steps, then run again to the end.
// 2. every branch, with main and its push rules now there: killed partway, then run again.
// Then the instance's refs must be exactly the source's, and a fresh mirror clone must pass fsck.
// The source is the clone's own remote-tracking refs, so the record's server isn't asked for anything.
import { execFileSync, spawn } from "node:child_process";
import { rmSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
const [checkout, clone] = process.argv.slice(2).map((p) => resolve(p)) as [string, string];
const base = "http://127.0.0.1:8951", dir = join(homedir(), ".config/githost/rehearsal"), tools = join(clone, "projects/selfhost/tools");
const remote = `${base}/githost/program.git`, src = join(dir, "source.git"), back = join(dir, "back.git");
const env = { ...process.env, SYNC_TOOLS: tools, GITHOST_SECRETS_DIR: join(dir, "secrets"), SYNC_DIR: join(dir, "sync"), GITHOST_AI_URL: base, GITHOST_AI_API_URL: base, SYNC_PROGRAM_SOURCE: src };
const git = (...a: string[]) => execFileSync("git", a, { encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "pipe"] }).trim();
const say = (l: string) => console.log(`${new Date().toISOString().slice(11, 19)} ${l}`);
const refs = () => git("ls-remote", remote, "refs/heads/*", "refs/tags/*").split("\n").filter(Boolean).map((l) => l.replace("\t", " ")).sort();
const pass = (killAt?: number) => new Promise<number | null>((done) => {
  const t0 = Date.now(), seen: string[] = [], c = spawn(process.execPath, [join(tools, "githost-ai-sync.ts"), "pass", "program"], { env, detached: true, stdio: ["ignore", "pipe", "pipe"] });
  for (const s of [c.stdout, c.stderr]) createInterface({ input: s }).on("line", (l) => { if (!l.includes(".githost/config")) seen.push(l.split(dir).join("<rehearsal>")); });
  const poll = killAt === undefined ? undefined : setInterval(() => { const n = refs().filter((r) => r.includes("refs/heads/import/")).length; if (n >= killAt) { clearInterval(poll); say(`cut off with ${n} steps in`); process.kill(-c.pid!, "SIGKILL"); } }, 1500);
  c.once("exit", (code) => { clearInterval(poll); say(`pass ended ${code} after ${((Date.now() - t0) / 1000).toFixed(0)} s: ${seen.slice(-4).join(" | ").slice(0, 600)}`); done(code); });
});
/** Tips the instance keeps after a delete or a force push, as anyone can list them. */
const kept = async (when: string) => { const r = await fetch(`${base}/api/v3/repos/githost/program/archived-refs?per_page=100`), t = await r.text(); let j: any; try { j = JSON.parse(t); } catch { j = t.slice(0, 100); } const list = (Array.isArray(j) ? j : Object.values(j ?? {}).find(Array.isArray) ?? []) as Record<string, unknown>[]; const names = list.map((x) => String(x.ref ?? x.name ?? x.ref_name ?? JSON.stringify(x))); say(`kept tips ${when}: ${r.status}, ${list.length} on the first page, ${names.filter((n) => n.includes("import/")).length} of them the seed's own steps${names.length > 0 ? `; such as ${names[0]!.slice(0, 160)}` : ""}`); };
const serve = spawn(process.execPath, [fileURLToPath(new URL("./rehearse.ts", import.meta.url)), checkout], { env, stdio: ["ignore", "pipe", "inherit"] });
const ended = new Promise<void>((r) => serve.once("exit", () => r()));
let ok = false;
try {
  await new Promise<void>((r, no) => { serve.once("exit", (c) => no(new Error(`the rehearsal exited ${c}`))); createInterface({ input: serve.stdout! }).on("line", (l) => { if (l.includes("FAILED")) no(new Error(l)); if (l.includes("rehearsal ready")) r(); }); });
  say("the sitting is done; seeding");
  git("init", "-q", "--bare", src); git("-C", src, "fetch", "-q", join(clone, ".git"), "refs/remotes/origin/main:refs/heads/main");
  await pass(15); say(`main there: ${refs().some((r) => r.endsWith("refs/heads/main"))}`);
  if (await pass() !== 0) throw new Error("the first retry failed");
  say(`main there: ${refs().some((r) => r.endsWith("refs/heads/main"))}`);
  await kept("after main alone");
  git("-C", src, "fetch", "-q", join(clone, ".git"), "+refs/remotes/origin/*:refs/heads/*"); git("-C", src, "update-ref", "-d", "refs/heads/HEAD");
  await pass(5);
  if (await pass() !== 0) throw new Error("the second retry failed");
  const want = git("-C", src, "for-each-ref", "--format=%(objectname) %(refname)", "refs/heads", "refs/tags").split("\n").sort(), got = refs();
  say(`refs: source ${want.length}, instance ${got.length}, ${want.join() === got.join() ? "identical" : "DIFFERENT"}`);
  await kept("at the end");
  git("clone", "-q", "--mirror", remote, back); git("-C", back, "fsck", "--full", "--strict"); say("a fresh mirror clone passes fsck");
  for (const u of ["", "/commits", "/projects"]) say(`page ${u || "/"}: ${(await fetch(`${base}/githost/program${u}`)).status}`);
  ok = want.join() === got.join();
} catch (e) { say(`FAILED: ${String((e as { stderr?: string }).stderr || e).slice(0, 600)}`); }
serve.removeAllListeners("exit"); serve.once("exit", () => {}); serve.kill("SIGTERM");
await Promise.race([ended, new Promise((r) => setTimeout(r, 20_000))]);
if (ok) rmSync(dir, { recursive: true, force: true });
say(ok ? "SEED RETRY OK; its folder deleted" : "SEED RETRY FAILED; its folder kept"); process.exit(ok ? 0 : 1);
