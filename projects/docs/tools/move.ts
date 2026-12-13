// The docs move (docs-build, 2026-12-12): run once at githost's root, on a clean tree.
//   node <program>/projects/docs/tools/move.ts
// Moves docs/*.md into docs/{using,api,selfhost,contributing}/ with git mv, splits docs/API.md by
// its `## ` sections into docs/api/ pages (headings verbatim, so anchors keep their slugs), leaves
// docs/API.md as an index of where each section went, adds front matter, rewrites links and
// prose citations inside docs/ into relative Markdown links, and rewrites citations elsewhere in
// the repository (code comments, scripts, README) to the new paths.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, posix } from "node:path";

const sh = (...a: string[]): string => execFileSync("git", a, { encoding: "utf8" });

// github-slugger's rule (what Astro and the engine use), with per-document dedup.
const slug = (s: string): string =>
  s
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, "")
    .replace(/ /g, "-");

type Front = { title: string; description: string; order: number };

// Single-file moves.
const MOVES: Record<string, { to: string; front: Front }> = {
  "AGENTS.md": {
    to: "using/agents.md",
    front: { title: "Working as an agent", description: "How an agent works on githost: its name and token, pushes, pull requests, search, CI, releases and what it may touch.", order: 50 },
  },
  "CI.md": {
    to: "using/ci.md",
    front: { title: "CI and workflows", description: "GitHub Actions-compatible workflows: exactly which part of the syntax githost runs, and how runs, checks and logs work.", order: 60 },
  },
  "SELFHOST.md": {
    to: "selfhost/index.md",
    front: { title: "Running your own githost", description: "From a fresh clone to a running instance on your Cloudflare account, with one command.", order: 1 },
  },
  "DEPLOY.md": {
    to: "selfhost/deploy.md",
    front: { title: "What a deployment is", description: "What runs where, the limits the design stays within, plans and billing, and what each operation costs.", order: 2 },
  },
  "SIGNIN.md": {
    to: "selfhost/signin.md",
    front: { title: "Sign-in providers", description: "Letting people sign in with GitHub, Google or your organization's OpenID Connect provider.", order: 3 },
  },
  "UPGRADING.md": {
    to: "selfhost/upgrading.md",
    front: { title: "Upgrading and storage", description: "How every store changes through versioned migrations, required stops, and how upgrades are proven.", order: 4 },
  },
  "BACKUP.md": {
    to: "selfhost/backup.md",
    front: { title: "Backup and recovery", description: "Getting a repository's data out whole, putting it back, backing up an instance, and what to do on a bad day.", order: 5 },
  },
  "RETENTION.md": {
    to: "selfhost/retention.md",
    front: { title: "How long things are kept", description: "What githost keeps forever, what expires and when, and how a store's growth shows.", order: 6 },
  },
  "UI.md": {
    to: "contributing/ui.md",
    front: { title: "UI conventions", description: "For anyone building a page in apps/web: page structure, tokens, components, voice, accessibility and the subrequest budget.", order: 2 },
  },
};

// API.md: each page takes whole `## ` sections, by heading text (verbatim).
type ApiPage = { file: string; h1: string; front: Front; sections: string[]; intro?: string };
const API: ApiPage[] = [
  {
    file: "api/auth.md",
    h1: "Authentication and tokens",
    front: { title: "Authentication and tokens", description: "Principals, sessions, tokens and fine-grained tokens, the administrator's endpoints, and signing in with a provider.", order: 2 },
    sections: ["Principals and authentication", "Fine-grained tokens"],
  },
  {
    file: "api/accounts.md",
    h1: "Accounts, organizations and agents",
    front: { title: "Accounts and agents", description: "Organizations and teams, your profile, the agents you own and the agents they make, and agents' activity.", order: 3 },
    sections: ["Organizations and teams", "Your profile, and agents you own", "Agents and activity"],
  },
  {
    file: "api/repositories.md",
    h1: "Repositories and their content",
    front: { title: "Repositories", description: "Creating and administering repositories, branch protection, roles, and reading refs, the ref log, history and content.", order: 4 },
    sections: ["Repositories", "Refs, log, history and content"],
  },
  {
    file: "api/code.md",
    h1: "Code and code search",
    front: { title: "Code and code search", description: "GitHub's shapes for contents, trees, blobs, commits and compare, commits githost makes for you, and code search.", order: 5 },
    sections: ["GitHub-shaped code API (`/api/v3`)", "Code search (`/api/v3`, GitHub's shapes)"],
  },
  {
    file: "api/pulls.md",
    h1: "Issues and pull requests",
    front: { title: "Issues and pull requests", description: "Pull requests from git with refs/for, and issues, pull requests, reviews, the merge queue and code owners in GitHub's shapes.", order: 6 },
    sections: ["Pull requests from git: `refs/for/<branch>`", "Issues and pull requests (GitHub's v3 shapes)"],
  },
  {
    file: "api/record.md",
    h1: "The record",
    front: { title: "The record", description: "Provenance, the record summary, overlaps and delegation: what githost keeps about who did what, and why.", order: 7 },
    sections: ["Provenance", "The record summary (ours; GitHub has none)", "Overlaps: who else is changing these files (ours; GitHub has none)", "Delegation (`/api/v3/repos/{owner}/{repo}/decisions`, a GitHost extension)"],
  },
  {
    file: "api/events.md",
    h1: "Events",
    front: { title: "Events", description: "Pulled notifications: the event feed, long polls, and one repository's events.", order: 8 },
    sections: ["Events: pulled notifications"],
  },
  {
    file: "api/releases.md",
    h1: "Tags, releases and forks",
    front: { title: "Tags, releases and forks", description: "Tags, releases and release assets, and forks, in GitHub's v3 shapes.", order: 9 },
    sections: ["GitHub v3: tags and releases", "GitHub v3: forks"],
  },
  {
    file: "api/ci.md",
    h1: "Actions, checks and statuses",
    front: { title: "Actions, checks and statuses", description: "Workflow runs, jobs and logs, variables and secrets, check runs and suites, and commit statuses.", order: 10 },
    sections: ["Actions, checks and statuses (CI)"],
  },
  {
    file: "api/v3.md",
    h1: "GitHub's REST API (v3)",
    front: { title: "GitHub's REST API (v3)", description: "The GitHub-shaped endpoints under /api/v3: conditional requests, webhooks, notifications, users, organizations and repositories.", order: 11 },
    sections: ["GitHub-shaped endpoints (`/api/v3`)", "REST API v3 (GitHub's shapes)"],
  },
  {
    file: "api/graphql.md",
    h1: "GraphQL",
    front: { title: "GraphQL", description: "POST /api/graphql: the part of GitHub's schema githost answers.", order: 12 },
    sections: ["GraphQL (`POST /api/graphql`)"],
  },
  {
    file: "api/gh.md",
    h1: "gh, the GitHub CLI",
    front: { title: "gh, the GitHub CLI", description: "Pointing gh at githost: its two transport paths, what works, and what doesn't.", order: 13 },
    sections: ["gh (the GitHub CLI)"],
  },
  {
    file: "api/mcp.md",
    h1: "MCP server",
    front: { title: "MCP server", description: "POST /mcp: githost's Model Context Protocol server for agents.", order: 14 },
    sections: ["MCP server (`POST /mcp`)"],
  },
  {
    file: "api/rate-limits.md",
    h1: "Rate limits",
    front: { title: "Rate limits", description: "GitHub's primary limits per account, what counts, and the headers that say where you stand.", order: 15 },
    sections: ["Rate limits"],
  },
  {
    file: "api/billing.md",
    h1: "Billing, plans and usage",
    front: { title: "Billing, plans and usage", description: "Billing where the operator turned it on, and plans, usage and notices.", order: 16 },
    sections: ["Billing (only where the operator turned it on)", "Plan and usage (plans, a GitHost extension)"],
  },
  {
    file: "api/index.md",
    h1: "The API",
    front: { title: "API overview", description: "githost's JSON API: conventions, errors, repository names, and where each part is documented.", order: 1 },
    sections: ["Development only: the demo seed's clock"],
  },
];

const front = (f: Front): string =>
  `---\ntitle: ${JSON.stringify(f.title)}\ndescription: ${JSON.stringify(f.description)}\norder: ${f.order}\n---\n\n`;

// ---- Parse API.md into preamble + `## ` sections (outside code fences).
const api = readFileSync("docs/API.md", "utf8").split("\n");
type Section = { title: string; lines: string[] };
const preamble: string[] = [];
const sections: Section[] = [];
{
  let fence = false;
  for (const line of api) {
    if (/^\s*(```|~~~)/.test(line)) fence = !fence;
    const m = !fence && /^## (.+)$/.exec(line);
    if (m) sections.push({ title: m[1]!, lines: [line] });
    else if (sections.length) sections.at(-1)!.lines.push(line);
    else preamble.push(line);
  }
}
const byTitle = new Map(sections.map((s) => [s.title, s]));
const assigned = new Set(API.flatMap((p) => p.sections));
for (const s of sections) if (!assigned.has(s.title)) throw new Error(`API.md section not assigned: ${s.title}`);
for (const p of API) for (const t of p.sections) if (!byTitle.has(t)) throw new Error(`no API.md section ${t}`);

// Old anchor (API.md, slug with dedup) → (new file, slug with dedup); every heading at any level.
const headingsOf = (lines: string[]): { text: string; level: number; slug: string }[] => {
  const seen = new Map<string, number>();
  const out: { text: string; level: number; slug: string }[] = [];
  let fence = false;
  for (const line of lines) {
    if (/^\s*(```|~~~)/.test(line)) fence = !fence;
    const m = !fence && /^(#{1,6}) (.+?)\s*#*$/.exec(line);
    if (!m) continue;
    const text = m[2]!.replace(/`/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1");
    const base = slug(text);
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    out.push({ text, level: m[1]!.length, slug: n ? `${base}-${n}` : base });
  }
  return out;
};
const pageLines = new Map<string, string[]>();
for (const p of API) {
  // A page of one section takes that section's heading, verbatim, as its title (# for ##), so the
  // page doesn't repeat itself and the old anchor still lands on it.
  const single = p.sections.length === 1 && p.file !== "api/index.md";
  const body: string[] = single ? [] : [`# ${p.h1}`, ""];
  if (p.file === "api/index.md") body.push(...preamble.slice(2), "PAGES_LIST", "");
  for (const t of p.sections) body.push(...byTitle.get(t)!.lines);
  if (single) body[0] = body[0]!.replace(/^## /, "# ");
  while (body.at(-1) === "") body.pop();
  pageLines.set(p.file, body);
}
const oldApiHeadings = headingsOf(api);
const anchorMap = new Map<string, { file: string; slug: string }>(); // old slug → new place
{
  // Each section's headings, by (section, index within it): old slugs (deduped over API.md) and
  // new slugs (deduped over the page the section went to).
  const count = new Map(sections.map((s) => [s.title, headingsOf(s.lines).length]));
  const newPlace = new Map<string, { file: string; slug: string }>();
  for (const p of API) {
    const all = headingsOf(pageLines.get(p.file)!);
    const hs = p.sections.length === 1 && p.file !== "api/index.md" ? all : all.filter((h) => h.level > 1);
    let k = 0;
    for (const t of p.sections) for (let j = 0; j < count.get(t)!; j++) newPlace.set(`${t}\0${j}`, { file: p.file, slug: hs[k++]!.slug });
    if (k !== hs.length) throw new Error(`heading count mismatch in ${p.file}`);
  }
  const old = oldApiHeadings.filter((h) => h.level > 1);
  let k = 0;
  for (const s of sections) for (let j = 0; j < count.get(s.title)!; j++) anchorMap.set(old[k++]!.slug, newPlace.get(`${s.title}\0${j}`)!);
}
// Section-name citations ("Rate limits", "Forks") → the heading that best matches.
const allApiHeadings = oldApiHeadings.filter((h) => h.level > 1);
const findSection = (name: string): { file: string; slug: string } | undefined => {
  const n = name.toLowerCase().replace(/`/g, "");
  const exact = allApiHeadings.find((h) => h.text.toLowerCase() === n);
  const pre = allApiHeadings.find((h) => h.text.toLowerCase().startsWith(n));
  const sub = allApiHeadings.find((h) => h.text.toLowerCase().includes(n));
  const h = exact ?? pre ?? sub;
  return h && anchorMap.get(h.slug);
};

// ---- Write the API pages and the moves.
for (const [from, m] of Object.entries(MOVES)) {
  mkdirSync(dirname(`docs/${m.to}`), { recursive: true });
  sh("mv", `docs/${from}`, `docs/${m.to}`);
}
mkdirSync("docs/api", { recursive: true });
const pagesList = API.filter((p) => p.file !== "api/index.md")
  .map((p) => `- [${p.front.title}](${posix.relative("api", p.file)}): ${p.front.description}`)
  .join("\n");
for (const p of API) {
  const text = pageLines.get(p.file)!.join("\n").replace("PAGES_LIST", `## The API, page by page\n\n${pagesList}`);
  writeFileSync(`docs/${p.file}`, front(p.front) + text + "\n");
}
// docs/API.md: where each section went (open branches and old citations still find their way).
writeFileSync(
  "docs/API.md",
  [
    "# The API has moved",
    "",
    "The API reference now lives in [`docs/api/`](api/index.md), one page per part, and is served at",
    "`/docs/api` on every instance. Each section of this file moved whole, its heading unchanged:",
    "",
    ...sections.map((s) => {
      const to = anchorMap.get(headingsOf([s.lines[0]!])[0]!.slug)!;
      return `- ${s.title.replace(/`/g, "")}: [${to.file}](${to.file}#${to.slug})`;
    }),
    "",
    "Edit the page under `docs/api/`, not this file.",
    "",
  ].join("\n"),
);

// ---- Front matter for moved files.
for (const m of Object.values(MOVES)) {
  const f = `docs/${m.to}`;
  writeFileSync(f, front(m.front) + readFileSync(f, "utf8"));
}

// ---- Rewrite links and citations inside docs/.
const NEW: Record<string, string> = Object.fromEntries(Object.entries(MOVES).map(([k, v]) => [k, v.to]));
const titleOf = (file: string): string =>
  Object.values(MOVES).find((m) => m.to === file)?.front.title ?? API.find((p) => p.file === file)?.front.title ?? file;
/** Where an old target (file name in docs/, optional anchor) lives now. */
const target = (oldFile: string, anchor: string | undefined): { file: string; anchor?: string } | undefined => {
  if (oldFile === "API.md") {
    if (!anchor) return { file: "api/index.md" };
    const to = anchorMap.get(anchor);
    if (!to) throw new Error(`API.md#${anchor} not found`);
    return { file: to.file, anchor: to.slug };
  }
  if (oldFile === "ARCHITECTURE.md") return { file: "../ARCHITECTURE.md", anchor };
  const to = NEW[oldFile];
  return to ? { file: to, anchor } : undefined;
};
const href = (fromFile: string, t: { file: string; anchor?: string }): string => {
  const rel = t.file === fromFile ? "" : posix.relative(posix.dirname(`docs/${fromFile}`), `docs/${t.file}`);
  return rel + (t.anchor ? `#${t.anchor}` : "");
};
const NAMES = "API|AGENTS|BACKUP|CI|DEPLOY|RETENTION|SELFHOST|SIGNIN|UI|UPGRADING|ARCHITECTURE";
const docFiles = [...Object.values(MOVES).map((m) => m.to), ...API.map((p) => p.file)];
const unresolved: string[] = [];
for (const file of docFiles) {
  // Which old file this page came from: same-file anchors in API pages are old API.md anchors.
  const origin = Object.entries(MOVES).find(([, m]) => m.to === file)?.[0] ?? "API.md";
  const lines = readFileSync(`docs/${file}`, "utf8").split("\n");
  let fence = false;
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i]!;
    if (/^\s*(```|~~~)/.test(line)) {
      fence = !fence;
      continue;
    }
    if (fence) {
      lines[i] = line.replace(new RegExp(`docs/(${NAMES})\\.md`, "g"), (_m, n: string) => `docs/${target(`${n}.md`, undefined)?.file ?? `${n}.md`}`);
      continue;
    }
    // 1. Markdown links: (X.md#a), (docs/X.md), (#a).
    line = line.replace(/\]\(((?:docs\/)?(?:[A-Z]+\.md))?(?:#([^)\s]+))?\)/g, (m, f: string | undefined, a: string | undefined) => {
      if (!f && !a) return m;
      const old = f ? f.replace(/^docs\//, "") : origin;
      const t = target(old, a);
      if (!t) return m;
      return `](${href(file, t)})`;
    });
    // 2. Prose citations: `docs/X.md` "Section" / docs/X.md, "Section" / bare docs/X.md.
    line = line.replace(
      new RegExp(`(\`?)(?:docs/)(${NAMES})\\.md\\1(?:(,? )"([^"]+)")?`, "g"),
      (m, _tick: string, n: string, _sep: string | undefined, section: string | undefined) => {
        const old = `${n}.md`;
        if (section) {
          if (old === "API.md") {
            const to = findSection(section);
            if (to) return `[${section}](${href(file, { file: to.file, anchor: to.slug })})`;
          } else {
            const t = target(old, undefined)!;
            const h = headingsOf(readFileSync(`docs/${t.file}`, "utf8").split("\n")).find((h) => h.text.toLowerCase().startsWith(section.toLowerCase()));
            if (h) return `[${section}](${href(file, { file: t.file, anchor: h.slug })})`;
          }
          unresolved.push(`${file}:${i + 1}: ${m}`);
        }
        const t = target(old, undefined);
        if (!t) return m;
        return `[${titleOf(t.file)}](${href(file, t)})${section ? `${_sep}"${section}"` : ""}`;
      },
    );
    lines[i] = line;
  }
  writeFileSync(`docs/${file}`, lines.join("\n"));
}

// ---- Citations elsewhere in the repository: paths only (they're comments, strings and prose).
const others = sh("grep", "-lE", `docs/(${NAMES.replace("|ARCHITECTURE", "")})\\.md`, "--", ".", ":!docs", ":!CHANGELOG.md")
  .split("\n")
  .filter(Boolean);
for (const f of others) {
  const src = readFileSync(f, "utf8");
  const out = src.replace(
    /docs\/(API|AGENTS|BACKUP|CI|DEPLOY|RETENTION|SELFHOST|SIGNIN|UI|UPGRADING)\.md(#[\w-]+)?((?:,|\\?"|,? \\?")?\s?\\?"([^"\\]+)\\?")?/g,
    (m, n: string, anchor: string | undefined, quoted: string | undefined, section: string | undefined) => {
      if (n === "API") {
        if (anchor) {
          const to = anchorMap.get(anchor.slice(1));
          return to ? `docs/${to.file}#${to.slug}${quoted ?? ""}` : m;
        }
        if (section) {
          const to = findSection(section);
          if (to) return `docs/${to.file}${quoted}`;
          unresolved.push(`${f}: ${m}`);
        }
        return m; // bare docs/API.md: the index says where each part went
      }
      return `docs/${NEW[`${n}.md`]}${anchor ?? ""}${quoted ?? ""}`;
    },
  );
  if (out !== src) writeFileSync(f, out);
}
console.log(`moved ${Object.keys(MOVES).length} files, wrote ${API.length} API pages, rewrote ${others.length} files elsewhere`);
if (unresolved.length) console.log(`unresolved citations (left as they were):\n  ${unresolved.join("\n  ")}`);
