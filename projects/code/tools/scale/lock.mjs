#!/usr/bin/env node
// scale-line, 2026-12-10. Run CMD holding the battery's large-run lock, refs/locks/battery-large on
// the githost remote (the same protocol as tests/battery/run.mjs largeLock: a commit whose message
// names holder and start; taken with --force-with-lease=<ref>: ; stale after 30 min). A scale run
// can outlast 30 min, so the lock is renewed every 10 min by a compare-and-swap to a commit with
// a fresh start. Released (CAS delete) when CMD exits or on TERM/INT/HUP, which go on to CMD.
// Usage: node lock.mjs <githost> CMD...
import { execFileSync, spawn } from "node:child_process";

const [githost, ...cmd] = process.argv.slice(2);
const REF = "refs/locks/battery-large", STALE = 30 * 60_000;
const g = (args) => execFileSync("git", args, { cwd: githost, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const remote = g(["remote", "get-url", "origin"]);
const tree = g(["hash-object", "-t", "tree", "-w", "/dev/null"]);
const holder = `scale-line ${githost} pid ${process.pid}`;
const mk = () => g(["commit-tree", tree, "-m", `battery-large lock\n\nholder: ${holder}\nstart: ${new Date().toISOString()}\n`]);
const say = (s) => console.error(`[lock] ${s}`);
let held = null;
for (let waited = 0; ; waited += 15) {
  const sha = mk();
  try { g(["push", "-q", `--force-with-lease=${REF}:`, remote, `${sha}:${REF}`]); held = sha; break; } catch {}
  let cur = "", msg = "";
  try { cur = g(["ls-remote", remote, REF]).split(/\s/)[0]; if (cur) { g(["fetch", "-q", remote, REF]); msg = g(["log", "-1", "--format=%B", cur]); } } catch {}
  if (!cur) continue;
  const since = Date.parse(/^start: (.+)$/m.exec(msg)?.[1] ?? "");
  if (!Number.isFinite(since) || Date.now() - since > STALE) {
    try { g(["push", "-q", `--force-with-lease=${REF}:${cur}`, remote, `${sha}:${REF}`]); held = sha; say(`broke stale lock (${/^holder: (.+)$/m.exec(msg)?.[1]})`); break; } catch { continue; }
  }
  if (waited % 300 === 0) say(`waiting for ${/^holder: (.+)$/m.exec(msg)?.[1]}`);
  await new Promise((r) => setTimeout(r, 15_000));
}
say(`taken (${held.slice(0, 8)})`);
const release = () => { if (!held) return; try { g(["push", "-q", `--force-with-lease=${REF}:${held}`, remote, `:${REF}`]); say("released"); } catch (e) { say(`release failed: ${e.message}`); } held = null; };
const renew = setInterval(() => {
  const sha = mk();
  try { g(["push", "-q", `--force-with-lease=${REF}:${held}`, remote, `${sha}:${REF}`]); held = sha; } catch (e) { say(`renew failed (lost?): ${e.message}`); }
}, 10 * 60_000);
const child = spawn(cmd[0], cmd.slice(1), { stdio: "inherit" });
for (const s of ["SIGTERM", "SIGINT", "SIGHUP"]) process.on(s, () => child.kill("SIGTERM"));
child.on("exit", (code, sig) => { clearInterval(renew); release(); process.exit(code ?? 128 + 15); });
