// The proof that the system hosts githost and the program record, on the githost checkout's tree.
// A local serve:system, both repositories pushed whole through githost-ai-sync, cloned back fresh and
// fsck'd, the pages looked at as an anonymous visitor (the code page's links followed, tags, releases),
// a new commit pushed to each and fetched back. Everything lives in WORK (outside $TMPDIR), deleted
// at the end; the report goes to OUT. The serve is this process's child and stops with it.
//   node proof.ts <githost checkout> <githost-ai-sync.ts> <work dir> <report file>
import { type ChildProcess, spawn, execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { writeFileSync, rmSync, existsSync, appendFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
const [G, TOOL, WORK, OUT] = process.argv.slice(2) as [string, string, string, string];
const here = dirname(fileURLToPath(import.meta.url));
const { claimIdp, claimFirstAdmin } = await import(join(G, "tests/signin/claim.ts"));
const port = 8933, base = `http://127.0.0.1:${port}`;
const say = (s: string) => { console.log(s); appendFileSync(OUT, s + "\n"); };
const secs = (t: number) => ((performance.now() - t) / 1000).toFixed(1);
const git = (args: string[]) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "pipe"] });
const errText = (e: any) => String((e.stdout ?? "") + (e.stderr ?? "") || e).slice(-2500);
rmSync(WORK, { recursive: true, force: true });
mkdirSync(WORK, { recursive: true, mode: 0o700 });
const state = join(WORK, "state");
const claim = randomBytes(16).toString("hex");
const idp = await claimIdp(base, ["owner1"]);
const serve: ChildProcess = spawn(process.execPath, [join(G, "scripts/serve-system.ts")], { cwd: G, env: { ...process.env, PORT: String(port), ADMIN_CLAIM: claim, GITHOST_STATE_DIR: state, ...idp.env }, stdio: ["ignore", "pipe", "pipe"] });
const serveLog = join(WORK, "serve.log");
serve.stdout!.on("data", (d) => appendFileSync(serveLog, d));
serve.stderr!.on("data", (d) => appendFileSync(serveLog, d));
let failures = 0;
const bad = (s: string) => { failures++; say(`FAIL ${s}`); };
try {
  await new Promise<void>((ready, fail) => {
    serve.on("exit", (c) => fail(new Error(`serve:system exited ${c}`)));
    createInterface({ input: serve.stdout! }).on("line", (l) => { if (l.includes("ready")) ready(); });
  });
  say(`serve:system ready on ${git(["-C", G, "rev-parse", "--short", "HEAD"]).trim()}`);
  const token: string = await claimFirstAdmin(base, claim, "owner1");
  const secrets = join(WORK, "secrets");
  mkdirSync(secrets, { mode: 0o700 });
  writeFileSync(join(secrets, "githost.ai-owner.env"), `OWNER_TOKEN=${token}\n`, { mode: 0o600 });
  writeFileSync(join(secrets, "githost.ai-mirror.env"), `GITHOST_MIRROR_USER=\nGITHOST_MIRROR_TOKEN=\n`, { mode: 0o600 });
  const env = { ...process.env, GITHOST_AI_URL: base, GITHOST_AI_API_URL: base, GITHOST_SECRETS_DIR: secrets, SYNC_DIR: join(WORK, "sync") };
  const tool = (args: string[]) => {
    const t = performance.now();
    try { const o = execFileSync(process.execPath, [TOOL, ...args], { env, encoding: "utf8", maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "pipe"] }); say(`sync ${args.join(" ")}: ok (${secs(t)} s) ${o.trim().split("\n").at(-1)}`); }
    catch (e) { bad(`sync ${args.join(" ")} after ${secs(t)} s\n${errText(e)}`); }
  };
  tool(["setup"]);
  const ONLY = (process.env.PROOF_ONLY ?? "githost,program").split(",");
  for (const r of ONLY) tool(["pass", r]);
  for (const r of ONLY) {
    say(`\n=== githost/${r}`);
    const src = join(WORK, "sync", `${r}.git`);
    const url = `${base}/githost/${r}.git`;
    const dir = join(WORK, `mirror-${r}`);
    let t = performance.now();
    try { git(["clone", "-q", "--mirror", url, dir]); say(`fresh mirror clone (anonymous): ${secs(t)} s`); }
    catch (e) { bad(`mirror clone after ${secs(t)} s: ${errText(e)}`); continue; }
    const refsOf = (d: string) => git(["-C", d, "for-each-ref", "--format=%(objectname) %(refname)", "refs/heads", "refs/tags"]);
    const objs = (d: string) => git(["-C", d, "rev-list", "--objects", "--branches", "--tags"]).split("\n").filter(Boolean).length;
    const a = refsOf(src), b = refsOf(dir);
    say(`refs: source ${a.split("\n").filter(Boolean).length}, clone ${b.split("\n").filter(Boolean).length}, identical ${a === b}`);
    if (a !== b) bad(`${r}: refs differ from the source`);
    const so = objs(src), co = objs(dir);
    say(`reachable objects: source ${so}, clone ${co}; ${git(["-C", dir, "count-objects", "-vH"]).match(/size-pack: .*/)?.[0]}`);
    if (so !== co) bad(`${r}: object counts differ`);
    t = performance.now();
    try { execFileSync("git", ["-C", dir, "fsck", "--full", "--strict"], { stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 26 }); say(`fsck --full --strict: clean (${secs(t)} s)`); }
    catch (e) { bad(`${r}: fsck: ${errText(e)}`); }
    const plain = join(WORK, `plain-${r}`);
    t = performance.now(); git(["clone", "-q", url, plain]); say(`plain clone: ${secs(t)} s`);
    writeFileSync(join(plain, `HOSTED-${Date.now()}.md`), "pushed to the system\n");
    git(["-C", plain, "add", "."]);
    git(["-C", plain, "-c", "user.name=proof", "-c", "user.email=proof@agents.invalid", "commit", "-qm", "a new commit on the system"]);
    const sha = git(["-C", plain, "rev-parse", "HEAD"]).trim();
    const branch = git(["-C", plain, "symbolic-ref", "--short", "HEAD"]).trim();
    // As the mirror agent: its header file through an include in the clone's own config.
    git(["-C", plain, "config", "include.path", join(secrets, "githost.ai-mirror.gitconfig")]);
    t = performance.now();
    try { git(["-C", plain, "push", "-q", "origin", `HEAD:refs/heads/${branch}`]); say(`push of a new commit to ${branch}: ${secs(t)} s`); }
    catch (e) { bad(`${r}: push: ${errText(e)}`); continue; }
    t = performance.now(); git(["-C", dir, "fetch", "-q", "origin"]); say(`fetch back: ${secs(t)} s`);
    const back = git(["-C", dir, "rev-parse", `refs/heads/${branch}`]).trim();
    say(`fetched ${branch} is the pushed commit: ${back === sha}`);
    if (back !== sha) bad(`${r}: fetched ${back}, pushed ${sha}`);
  }
  say("\n=== pages (anonymous)");
  try { const o = execFileSync(process.execPath, [join(here, "pages.ts"), base], { encoding: "utf8", maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "pipe"] }); say(o.trim()); failures += (o.match(/^FAIL/gm) ?? []).length; }
  catch (e) { bad(`pages: ${errText(e)}`); }
  let errs = "0"; try { errs = execFileSync("grep", ["-ciE", "uncaught|exception|error:", serveLog], { encoding: "utf8" }).trim(); } catch {}
  say(`\nserve log lines with errors: ${errs}`);
  say(`state ${execFileSync("du", ["-sh", state], { encoding: "utf8" }).trim().split("\t")[0]}; failures: ${failures}`);
} catch (e) { bad(`harness: ${errText(e)}`); }
finally {
  serve.kill("SIGTERM");
  await new Promise((r) => setTimeout(r, 3000));
  if (serve.exitCode === null) serve.kill("SIGKILL");
  void idp.close();
  if (existsSync(serveLog)) execFileSync("cp", [serveLog, `${OUT}.serve.log`]);
  rmSync(WORK, { recursive: true, force: true });
  say("serve stopped; work dir deleted");
  process.exit(failures > 0 ? 1 : 0);
}
