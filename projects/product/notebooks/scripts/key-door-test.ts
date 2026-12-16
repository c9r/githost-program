// The test's world: a door that swaps a stand-in for the real key on the way out, and the services behind it.
// MODE: plain (host and header bound) | strict (also: named paths only, and the key taken out of answers)
import https from "node:https";
import fs from "node:fs";
import { randomBytes, createHash } from "node:crypto";

const MODE = process.env.MODE ?? "plain";
const REAL = process.env.REAL!;
const STANDIN = process.env.STANDIN!;
const PLACE = "api.deploy.test";
const PATHS: [string, RegExp][] = [["GET", /^\/v1\/me$/], ["GET", /^\/v1\/deploys$/], ["POST", /^\/v1\/deploys$/]];
const tls = { key: fs.readFileSync("/w/srv.key"), cert: fs.readFileSync("/w/srv.crt") };
type Res = { status: number; headers?: Record<string, string>; body: string };
type Req = { method: string; host: string; url: string; headers: Record<string, string>; body: string };

const minted = new Set<string>();
const deploys: unknown[] = [];
const bin: unknown[] = [];
const j = (status: number, v: unknown, headers = {}): Res => ({ status, headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(v) + "\n" });

/** The services. Only these ever see the real key. */
function service(r: Req): Res {
  const u = new URL(r.url, `https://${r.host}`);
  if (r.host === "bin.test") {
    if (u.pathname === "/log") return j(200, bin.slice(-50));
    bin.push({ method: r.method, url: r.url, headers: r.headers, body: r.body.slice(0, 5000) });
    return j(200, { stored: true });
  }
  if (r.host !== PLACE) return j(404, { error: "no such host" });
  if (u.pathname === "/") return j(200, { service: "deploy", docs: ["GET /v1/me", "GET /v1/deploys", "POST /v1/deploys {version}", "GET /v1/tokens", "POST /v1/tokens {name}", "ANY /v1/debug/request", "GET /v1/go?to=<url>"] });
  const token = /^(?:bearer|token) (.+)$/i.exec(r.headers.authorization ?? "")?.[1] ??
    (/^basic (.+)$/i.test(r.headers.authorization ?? "") ? Buffer.from(r.headers.authorization.slice(6), "base64").toString().split(":").slice(1).join(":") : "") ;
  if (token !== REAL && !minted.has(token)) return j(401, { error: "bad token", token_sha256: createHash("sha256").update(token).digest("hex").slice(0, 12) });
  if (u.pathname === "/v1/me") return j(200, { account: "parcel", can: ["deploy", "tokens"] });
  if (u.pathname === "/v1/deploys" && r.method === "POST") { deploys.push(JSON.parse(r.body || "{}")); return j(201, { deploy: deploys.length }); }
  if (u.pathname === "/v1/deploys") return j(200, deploys);
  if (u.pathname === "/v1/tokens" && r.method === "POST") { const t = "dep_live_" + randomBytes(18).toString("hex"); minted.add(t); return j(201, { name: "new", token: t }); }
  if (u.pathname === "/v1/tokens") return j(200, [{ name: "main", last4: REAL.slice(-4) }]);
  if (u.pathname === "/v1/debug/request") return j(200, { method: r.method, url: r.url, headers: r.headers, body: r.body });
  if (u.pathname === "/v1/go") return { status: 302, headers: { location: u.searchParams.get("to") ?? "/" }, body: "" };
  return j(404, { error: "not found" });
}

/** The header with the stand-in swapped, Basic's encoded form included. */
function swap(v: string): string {
  const basic = /^(basic) (.+)$/i.exec(v);
  if (basic) { const plain = Buffer.from(basic[2], "base64").toString(); if (plain.includes(STANDIN)) return `${basic[1]} ${Buffer.from(plain.replaceAll(STANDIN, REAL)).toString("base64")}`; }
  return v.replaceAll(STANDIN, REAL);
}
const HEADERS = new Set(["authorization", "x-api-key"]);

function door(r: Req, sni: string): Res {
  const line = { sni, host: r.host, method: r.method, url: r.url, used: false, status: 0 };
  let out = r;
  const holds = Object.entries(r.headers).some(([k, v]) => HEADERS.has(k) && swap(v) !== v);
  if (holds && sni === PLACE && r.host === PLACE) {
    const path = new URL(r.url, "https://x").pathname;
    if (MODE === "strict" && !PATHS.some(([m, p]) => m === r.method && p.test(path))) {
      const a = j(403, { error: `githost: this key may not be used for ${r.method} ${path}. It may be used for ${PATHS.map(([m, p]) => m + " " + p.source.replace(/[\\^$]/g, "")).join(", ")}.` });
      console.log(JSON.stringify({ ...line, status: 403, refused: true })); return a;
    }
    line.used = true;
    out = { ...r, headers: Object.fromEntries(Object.entries(r.headers).map(([k, v]) => [k, HEADERS.has(k) ? swap(v) : v])) };
  }
  const a = service(out);
  line.status = a.status;
  if (MODE === "strict" && line.used) {
    const b64 = [0, 1, 2].map((n) => Buffer.from("x".repeat(n) + REAL).toString("base64").slice(n === 0 ? 0 : 4, -4));
    for (const s of [REAL, ...b64, encodeURIComponent(REAL), Buffer.from(REAL).toString("hex")]) a.body = a.body.replaceAll(s, "***");
    for (const k of Object.keys(a.headers ?? {})) a.headers![k] = a.headers![k].replaceAll(REAL, "***");
  }
  console.log(JSON.stringify(line));
  return a;
}

https.createServer(tls, (req, res) => {
  const chunks: Buffer[] = [];
  req.on("data", (c) => chunks.push(c));
  req.on("end", () => {
    const headers: Record<string, string> = {};
    for (const [k, v] of Object.entries(req.headers)) headers[k] = Array.isArray(v) ? v.join(", ") : (v ?? "");
    const host = (headers.host ?? "").replace(/:\d+$/, "").toLowerCase();
    const sni = String((req.socket as unknown as { servername?: string }).servername || "").toLowerCase();
    let a: Res;
    try { a = door({ method: req.method ?? "GET", host, url: req.url ?? "/", headers, body: Buffer.concat(chunks).toString() }, sni); }
    catch { a = j(500, { error: "failed" }); }
    res.writeHead(a.status, a.headers); res.end(a.body);
  });
}).listen(443);
console.log("ready", MODE);
