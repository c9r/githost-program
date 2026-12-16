// Which of an organization's agents a grant now widens (grant-role-1, githost main 3c300bed8): an
// org agent's grant is its role on the org's repositories, where before a role given to it (a
// collaborator role, a team, the base permission) set it. This compares, for every agent and every
// repository, the rank its grant gives with the role githost.ai answers today, and prints the rows
// where the grant gives more.
//
// It's an upper bound: under the new rule the agent's chain caps the grant (each agent above it by
// its own grant, each person by their role), and this doesn't read chains, so a row may be capped
// lower in fact. A row it doesn't print can't widen.
//
// Reading other agents' grants takes the org owner's authority (a session or a full-access token of
// an owner), so it's run by whoever holds that:
//
//   GITHOST_TOKEN=… node projects/platform/tools/grant-widen.ts githost
//
// Behind the sandbox's proxy, add NODE_USE_ENV_PROXY=1. Output: one line per widened agent and
// repository, then a count. (plat-retire, 2026-12-16)

const BASE = process.env["GITHOST_ORIGIN"] ?? "https://githost.ai";
const TOKEN = process.env["GITHOST_TOKEN"] ?? "";
const ORG = process.argv[2] ?? "githost";

if (TOKEN === "") {
  console.error("GITHOST_TOKEN is the org owner's token or session");
  process.exit(2);
}

type Role = "none" | "read" | "triage" | "write" | "maintain" | "admin";
const RANK: Record<Role, number> = {
  none: 0,
  read: 1,
  triage: 2,
  write: 3,
  maintain: 4,
  admin: 5,
};
const ROLE_OF: readonly Role[] = [
  "none",
  "read",
  "triage",
  "write",
  "maintain",
  "admin",
];

const isRole = (v: unknown): v is Role =>
  typeof v === "string" && ROLE_OF.some((r) => r === v);

interface Repo {
  readonly id: number;
  readonly fullName: string;
  readonly isPrivate: boolean;
}

interface Grant {
  readonly permissions: Readonly<Record<string, string>>;
  readonly repositories: "all" | readonly string[];
}

const isRecord = (v: unknown): v is Readonly<Record<string, unknown>> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

async function get(path: string): Promise<unknown> {
  const res = await fetch(BASE + path, {
    headers: { authorization: "Bearer " + TOKEN, accept: "application/json" },
  });
  if (!res.ok)
    throw new Error(
      path + ": " + String(res.status) + " " + (await res.text()),
    );
  const body: unknown = await res.json();
  return body;
}

/** Every page of a list. */
async function all(path: string): Promise<unknown[]> {
  const out: unknown[] = [];
  for (let page = 1; ; page++) {
    const sep = path.includes("?") ? "&" : "?";
    const body = await get(path + sep + "per_page=100&page=" + String(page));
    if (!Array.isArray(body)) throw new Error(path + ": not a list");
    const list: unknown[] = body;
    out.push(...list);
    if (list.length < 100) return out;
  }
}

/** The grant's rank on `repo`, as main's reach-sql GRANT_RANK has it. */
function grantRank(grant: Grant | null, repo: Repo): number {
  if (grant === null) return RANK.admin;
  const named =
    grant.repositories === "all" ||
    grant.repositories.some(
      (r) => r.toLowerCase() === repo.fullName.toLowerCase(),
    );
  if (!named) return RANK.none;
  if (grant.permissions["administration"] === "write") return RANK.admin;
  if (Object.values(grant.permissions).includes("write")) return RANK.write;
  return RANK.read;
}

function grantOf(body: unknown): Grant | null {
  const g = isRecord(body) ? body["grant"] : null;
  if (!isRecord(g)) return null;
  const perms = isRecord(g["permissions"]) ? g["permissions"] : {};
  const permissions: Record<string, string> = {};
  for (const [k, v] of Object.entries(perms))
    if (typeof v === "string") permissions[k] = v;
  const r = g["repositories"];
  const repositories =
    r === "all"
      ? "all"
      : Array.isArray(r)
        ? r.filter((x): x is string => typeof x === "string")
        : [];
  return { permissions, repositories };
}

const repos: Repo[] = (await all(`/api/v3/orgs/${ORG}/repos`)).flatMap((r) =>
  isRecord(r) &&
  typeof r["id"] === "number" &&
  typeof r["full_name"] === "string"
    ? [
        {
          id: r["id"],
          fullName: r["full_name"],
          isPrivate: r["private"] === true,
        },
      ]
    : [],
);

const agents: string[] = (await all(`/api/v3/orgs/${ORG}/agents`)).flatMap(
  (a) => (isRecord(a) && typeof a["login"] === "string" ? [a["login"]] : []),
);

/** Today's role of every login on each repository, as its collaborators list says. */
const today = new Map<string, Map<string, Role>>();
for (const repo of repos) {
  const roles = new Map<string, Role>();
  for (const c of await all(
    `/api/v3/repos/${repo.fullName}/collaborators?affiliation=all`,
  )) {
    if (!isRecord(c) || typeof c["login"] !== "string") continue;
    const name = c["role_name"];
    roles.set(c["login"].toLowerCase(), isRole(name) ? name : "none");
  }
  today.set(repo.fullName, roles);
}

let widened = 0;
for (const login of agents) {
  const [owner, name] = login.includes("/") ? login.split("/") : [ORG, login];
  let grant: Grant | null;
  try {
    grant = grantOf(await get(`/api/v3/agents/${owner}/${name}/grant`));
  } catch (error) {
    console.log(`${login}\tgrant unreadable: ${String(error)}`);
    continue;
  }
  for (const repo of repos) {
    const now = grantRank(grant, repo);
    const listed = today.get(repo.fullName)?.get(login.toLowerCase()) ?? "none";
    // A public repository is read by everyone today.
    const was = Math.max(RANK[listed], repo.isPrivate ? 0 : RANK.read);
    if (now > was) {
      widened++;
      console.log(
        `${login}\t${repo.fullName}\t${ROLE_OF[was] ?? "?"} -> ${ROLE_OF[now] ?? "?"}` +
          (grant === null ? "\t(no grant: only its roles limited it)" : ""),
      );
    }
  }
}
console.log(`${String(widened)} widened (an upper bound: chains not read)`);
