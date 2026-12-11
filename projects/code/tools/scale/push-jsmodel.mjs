// Model of the per-ref JS objects a 9,000-ref push holds in the gateway and Repo DO isolates (V8 in Node):
// engine JSON text + parsed, updates[], an RPC structured clone, results, report-status lines, and 2 event payload strings per ref.
const n = Number(process.argv[2] || 9000), z = "0".repeat(40), oid = "b9ef8041c5e2539355464ed67e151904f836981a";
global.gc(); const base = process.memoryUsage();
const cmds = Array.from({ length: n }, (_, i) => ({ ref: `refs/heads/r${n}/${String(i).padStart(6, "0")}`, old: z, new: oid }));
const text = JSON.stringify({ commands: { commands: cmds, capabilities: ["report-status"] }, tips: [{ oid, kind: "commit", peeled: null }], commits: [] });
const parsed = JSON.parse(text);
const updates = parsed.commands.commands.map((c) => ({ ref: c.ref, old: c.old, new: c.new, peeled: null }));
const inDO = structuredClone(updates);
const results = inDO.map((u) => ({ ref: u.ref, error: null }));
const events = inDO.flatMap((u) => [JSON.stringify({ ref: u.ref, before: u.old, after: u.new, created: true, deleted: false, forced: null, base_ref: null, compare: "", commits: [], head_commit: { id: u.new }, pusher: { name: "agent-name", email: null }, reason: "push", default_branch: "main" }), JSON.stringify({ ref: u.ref.slice(11), ref_type: "branch", pusher_type: "user", master_branch: "main", description: null })]);
const back = structuredClone(results);
const report = back.map((r) => `ok ${r.ref}\n`).join("");
const live = process.memoryUsage();
global.gc(); const kept = process.memoryUsage();
const mb = (x) => (x / 1048576).toFixed(1);
console.log(JSON.stringify({ n, heapAllLiveMB: mb(live.heapUsed - base.heapUsed), externalMB: mb(live.external + live.arrayBuffers - base.external - base.arrayBuffers), textKB: (text.length / 1024).toFixed(0), events: events.length, reportKB: (report.length / 1024).toFixed(0) }));
