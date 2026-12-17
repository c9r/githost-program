// New keys for an instance whose kept keys may have been read: rewrites its kept file (githost-system.prod.env) so the
// next `pnpm selfhost` installs them. Prints names only, never a value.   node new-keys.ts <secrets folder>
// Replaced: every Worker's SERVICE_KEYS and their public halves, PRINCIPAL_KEYS, AUTH_SEAL_KEYS, IMAGE_PROXY_KEYS,
// RUNNER_SECRET, the sealing keys for Claude keys and saved keys (what they sealed is lost), ADMIN_CLAIM, ACCEPTANCE_TOKEN,
// and R2's credentials (dropped, so the deploy makes a new token; delete the old one after).
// DATA_KEYS gets a new first key, which seals from now on; the old one stays to open what it sealed (CI secrets,
// webhook secrets) until those are set again. VAPID is kept: a new pair unsubscribes every device.
import { randomBytes } from "node:crypto";
import { readFileSync, writeFileSync, copyFileSync } from "node:fs";
import { join } from "node:path";
import { makeKeys, type KeySet } from "../../../../githost/config/keys.ts";
const file = join(process.argv[2]!, "githost-system.prod.env"), text = readFileSync(file, "utf8");
const env = Object.fromEntries(text.split("\n").filter((l) => l.includes("=")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
const old = JSON.parse(env.KEYSET!) as KeySet, fresh = makeKeys();
const shared: Record<string, string> = { ...old.shared };
for (const k of ["AUTH_SEAL_KEYS", "IMAGE_PROXY_KEYS", "RUNNER_SECRET", "CLAUDE_KEYS", "CLAUDE_PUBLIC_KEYS", "KEYS_PRIVATE_KEYS", "KEYS_PUBLIC_KEYS"]) if (k in shared || k in fresh.shared) shared[k] = fresh.shared[k]!;
const data = JSON.parse(old.shared.DATA_KEYS ?? "[]") as { kid: string; key: string }[];
const next = `c${Math.max(0, ...data.map((d) => Number(d.kid.slice(1)) || 0)) + 1}`;
shared.DATA_KEYS = JSON.stringify([{ kid: next, key: randomBytes(32).toString("base64") }, ...data]);
const keys: KeySet = { service: fresh.service, servicePublic: fresh.servicePublic, principal: fresh.principal, principalPublic: fresh.principalPublic, shared };
const out: Record<string, string> = { ...env, KEYSET: JSON.stringify(keys), ADMIN_CLAIM: randomBytes(24).toString("base64url") };
if ("ACCEPTANCE_TOKEN" in env) out.ACCEPTANCE_TOKEN = randomBytes(32).toString("hex");
delete out.R2_ACCESS_KEY_ID; delete out.R2_SECRET_ACCESS_KEY;
copyFileSync(file, `${file}.before-new-keys`);
writeFileSync(file, Object.entries(out).map(([k, v]) => `${k}=${v}`).join("\n") + "\n", { mode: 0o600 });
console.log(`new: SERVICE_KEYS (${Object.keys(keys.service).join(", ")}), PRINCIPAL_KEYS, ${Object.keys(shared).filter((k) => shared[k] !== old.shared[k]).join(", ")} (DATA_KEYS now seals with ${next}, opens ${data.map((d) => d.kid).join(", ")} too), ADMIN_CLAIM${"ACCEPTANCE_TOKEN" in env ? ", ACCEPTANCE_TOKEN" : ""}; R2 credentials dropped (the deploy makes new ones). Kept: VAPID. The old file: ${file}.before-new-keys`);
