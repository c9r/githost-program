// A stand-in for githost: fetches see main; pushes are shown the newest commit that isn't an issue's.
import { createServer } from "node:http";
import { execFileSync, spawn } from "node:child_process";
import { appendFileSync, existsSync, readFileSync, writeFileSync, mkdirSync, chmodSync } from "node:fs";
import { gunzipSync } from "node:zlib";
const root = process.argv[2]!, real = root + "/real.git", view = root + "/view.git", marks = root + "/marks";
const newOid = process.argv[3] === "new-oid";
const g = (dir: string, ...a: string[]) => execFileSync("git", ["-C", dir, ...a], { encoding: "utf8" }).trim();
const marked = () => new Set(existsSync(marks) ? readFileSync(marks, "utf8").split("\n") : []);
const codeTip = () => { const m = marked(); let t = g(real, "rev-parse", "main"); while (m.has(t)) t = g(real, "rev-parse", t + "^1"); return t; };
if (!existsSync(view)) {
  execFileSync("git", ["init", "-q", "--bare", "-b", "main", view]);
  writeFileSync(view + "/objects/info/alternates", real + "/objects\n");
  g(view, "config", "receive.procReceiveRefs", newOid ? "refs/heads/main" : "refs/none");
  g(view, "config", "receive.advertisePushOptions", "true");
}
const join = (code: string, next: string): string => {
  g(real, "fetch", "-q", view, next);
  const tip = g(real, "rev-parse", "main");
  let to = next;
  try { g(real, "merge-base", "--is-ancestor", tip, next); } catch {
    const tree = g(real, "merge-tree", "--write-tree", next, tip);
    to = g(real, "-c", "user.name=githost", "-c", "user.email=g@g.invalid", "commit-tree", tree, "-p", next, "-p", tip, "-m", "Join issues");
    appendFileSync(marks, to + "\n");
  }
  g(real, "update-ref", "refs/heads/main", to, tip);
  return to;
};
// What the hook would do, done here: the tip a push lands at is known before git is answered.
mkdirSync(view + "/hooks", { recursive: true });
writeFileSync(view + "/hooks/proc-receive", `#!/usr/bin/env node
const {readSync,writeSync}=require("fs"),http=require("http");let b=Buffer.alloc(0);
const more=()=>{const c=Buffer.alloc(65536);const n=readSync(0,c);b=Buffer.concat([b,c.subarray(0,n)])};
const pkt=()=>{while(b.length<4)more();const n=parseInt(b.subarray(0,4).toString(),16);if(n===0){b=b.subarray(4);return null}while(b.length<n)more();const r=b.subarray(4,n).toString();b=b.subarray(n);return r};
const w=s=>writeSync(1,s===null?"0000":(s.length+4).toString(16).padStart(4,"0")+s);
pkt();pkt();w("version=1\\0push-options\\n");w(null);
const c=[];for(let l;(l=pkt())!==null;)c.push(l.trim().split(" "));
const {execFileSync}=require("child_process");
(async()=>{for(const [o,n,r] of c){execFileSync("git",["update-ref",r,n]);
const to=await (await fetch("http://127.0.0.1:"+process.env.JPORT+"/join?old="+o+"&new="+n)).text();
w("ok "+r+"\\n");w("option new-oid "+to+"\\n")}w(null)})();`);
chmodSync(view + "/hooks/proc-receive", 0o755);
const seen = new Map<string, string>(); // what each credential last saw of main: a fetch, or its own push
const onlyIssuesSince = (from: string) => { const m = marked(), tip = g(real, "rev-parse", "main");
  return g(real, "rev-list", tip, "^" + from).split("\n").filter(Boolean).every((c) => m.has(c)); };
const shown = (who: string) => { const tip = g(real, "rev-parse", "main"), t = seen.get(who); if (t === undefined) return codeTip();
  try { g(real, "merge-base", "--is-ancestor", t, "main"); } catch { return tip; }
  return onlyIssuesSince(t) ? t : tip; };
const s = createServer((q, r) => {
  const u = new URL(q.url!, "http://x"), port = String((s.address() as { port: number }).port);
  if (u.pathname === "/join") { const d = execFileSync("sh", ["-c", "true"]); void d; r.end(join(u.searchParams.get("old")!, u.searchParams.get("new")!)); return; }
  const push = u.searchParams.get("service") === "git-receive-pack" || u.pathname.endsWith("git-receive-pack");
  if (u.pathname !== "/join" && !q.headers.authorization) { r.statusCode = 401; r.setHeader("www-authenticate", 'Basic realm="x"'); r.end(); return; }
  const who = Buffer.from(String(q.headers.authorization).slice(6), "base64").toString().split(":")[0]!;
  const before = push ? shown(who) : "";
  if (push) g(view, "update-ref", "refs/heads/main", before);
  const svc = push ? "receive-pack" : "upload-pack", dir = push ? view : real, info = u.pathname.endsWith("/info/refs");
  const env = { ...process.env, JPORT: port, ...(q.headers["git-protocol"] ? { GIT_PROTOCOL: String(q.headers["git-protocol"]) } : {}) };
  const chunks: Buffer[] = [];
  q.on("data", (c: Buffer) => chunks.push(c)).on("end", () => {
    let body = Buffer.concat(chunks); if (q.headers["content-encoding"] === "gzip") body = gunzipSync(body);
    const p = spawn("git", [...(push ? ["-c", "receive.denyNonFastForwards=false"] : []), svc, "--stateless-rpc", ...(info ? ["--advertise-refs"] : []), dir], { env });
    const out: Buffer[] = []; p.stdout.on("data", (c: Buffer) => out.push(c)); p.stderr.pipe(process.stderr);
    p.on("close", () => {
      if (push && !info && !newOid) { const now = g(view, "rev-parse", "main"); if (now !== before) { join("", now); seen.set(who, now); } }
      if (!push && !info) seen.set(who, g(real, "rev-parse", "main"));
      r.setHeader("content-type", `application/x-git-${svc}-${info ? "advertisement" : "result"}`); r.setHeader("cache-control", "no-cache");
      const head = `# service=git-${svc}\n`;
      r.end(Buffer.concat([...(info ? [Buffer.from((head.length + 4).toString(16).padStart(4, "0") + head + "0000")] : []), ...out]));
    });
    p.stdin.end(body);
  });
});
s.listen(Number(process.argv[4]), "127.0.0.1", () => writeFileSync(root + "/up", "1"));
