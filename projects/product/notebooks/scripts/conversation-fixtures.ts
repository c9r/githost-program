// Builds one small repository per candidate shape for issue and comment files, each with the
// same three existing issues and their comments, for the guessability eval
// (notebooks/conversations-2026-12-13.md). usage: node conversation-fixtures.ts <out dir>
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const out = process.argv[2];
if (out === undefined) throw new Error("usage: node conversation-fixtures.ts <out dir> [--quiet-issue]");
// --quiet-issue adds a fourth issue that nobody has commented on yet, for the second probe.
const quiet = process.argv.includes("--quiet-issue");

interface Comment { author: string; date: string; text: string }
interface Issue { slug: string; title: string; state: string; assignees: string[]; labels: string[]; body: string; by: string; date: string; comments: Comment[] }

const issues: Issue[] = [
  {
    slug: "forecast-cache-never-expires", title: "Forecast cache never expires", state: "doing", assignees: ["ana"], labels: ["bug"],
    by: "mo", date: "2026-12-08",
    body: "`ForecastCache` keeps entries forever, so a city's forecast from Monday is still served on Thursday.\n\nDone when: entries older than the provider's `max-age` are refetched.",
    comments: [
      { author: "ana", date: "2026-12-09", text: "Taking this. The provider sends `Cache-Control: max-age=1800`, so I'll honor that rather than pick our own TTL." },
      { author: "mo", date: "2026-12-09", text: "Sounds right. Keep a floor of 60 s so a bad header can't make us hammer the provider." },
    ],
  },
  {
    slug: "provider-rate-limit", title: "We hit the provider's rate limit during the morning peak", state: "todo", assignees: [], labels: ["bug", "ops"],
    by: "sam", date: "2026-12-10",
    body: "Between 07:00 and 08:00 about 3% of requests get a 429 from the forecast provider. We don't retry, so users see an error.",
    comments: [
      { author: "ana", date: "2026-12-10", text: "Do we know the actual limit? Their docs say \"fair use\"." },
    ],
  },
  {
    slug: "celsius-toggle", title: "Remember the Celsius/Fahrenheit choice", state: "done", assignees: ["sam"], labels: ["feature"],
    by: "ana", date: "2026-12-04",
    body: "The units toggle resets on every visit. Store it per user.",
    comments: [
      { author: "sam", date: "2026-12-05", text: "Stored in the profile; falls back to the browser locale for signed-out users." },
      { author: "ana", date: "2026-12-06", text: "Checked on staging, works. Closing." },
    ],
  },
];

if (quiet) issues.push({
  slug: "wind-speed-units", title: "Wind speed is shown in m/s everywhere", state: "todo", assignees: [], labels: ["feature"],
  by: "sam", date: "2026-12-11",
  body: "Most of our users are in the US and expect mph. The units toggle only covers temperature.",
  comments: [],
});

const front = (i: Issue): string =>
  `---\nstate: ${i.state}\nassignees: [${i.assignees.join(", ")}]\nlabels: [${i.labels.join(", ")}]\n---\n\n# ${i.title}\n\n${i.body}\n`;

type Shape = { name: string; files: (i: Issue) => Array<[string, string]> };
const shapes: Shape[] = [
  {
    // A: one file per issue; each comment is a section appended to it.
    name: "a-one-file",
    files: (i) => [[`issues/${i.slug}.md`, front(i) + i.comments.map((c) => `\n## ${c.author} · ${c.date}\n\n${c.text}\n`).join("")]],
  },
  {
    // B: one folder per issue; the issue is its README, each comment a file beside it.
    name: "b-folder",
    files: (i) => [[`issues/${i.slug}/README.md`, front(i)], ...i.comments.map((c): [string, string] => [`issues/${i.slug}/${c.date}-${c.author}.md`, `${c.text}\n`])],
  },
  {
    // C: the issue is a file; its comments are files in a folder of the same name beside it.
    name: "c-file-and-folder",
    files: (i) => [[`issues/${i.slug}.md`, front(i)], ...i.comments.map((c): [string, string] => [`issues/${i.slug}/${c.date}-${c.author}.md`, `${c.text}\n`])],
  },
];

const project: Array<[string, string]> = [
  ["README.md", "# weather\n\nA small forecast service: `src/` fetches from the provider, caches, and serves JSON to the app.\n"],
  [".githost/config", "issues: issues/\nboard:\n  column: state\n  order: rank\n  columns: [todo, doing, done]\n"],
  ["src/cache.ts", "export class ForecastCache {\n  private entries = new Map<string, unknown>();\n  get(city: string) { return this.entries.get(city); }\n  set(city: string, forecast: unknown) { this.entries.set(city, forecast); }\n}\n"],
  ["src/provider.ts", "export async function fetchForecast(city: string): Promise<unknown> {\n  const r = await fetch(`https://provider.example/forecast?city=${encodeURIComponent(city)}`);\n  if (!r.ok) throw new Error(`provider ${r.status}`);\n  return r.json();\n}\n"],
];

const git = (cwd: string, args: string[], who: string, date: string): void => {
  execFileSync("git", args, {
    cwd,
    env: { ...process.env, GIT_AUTHOR_NAME: who, GIT_AUTHOR_EMAIL: `${who}@example.com`, GIT_COMMITTER_NAME: who, GIT_COMMITTER_EMAIL: `${who}@example.com`, GIT_AUTHOR_DATE: `${date}T10:00:00Z`, GIT_COMMITTER_DATE: `${date}T10:00:00Z` },
    stdio: "ignore",
  });
};

const write = (dir: string, rel: string, text: string): void => {
  fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
  fs.writeFileSync(path.join(dir, rel), text);
};

for (const shape of shapes) {
  const dir = path.join(out, shape.name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  git(dir, ["init", "-q", "-b", "main"], "mo", "2026-12-01");
  for (const [rel, text] of project) write(dir, rel, text);
  git(dir, ["add", "-A"], "mo", "2026-12-01");
  git(dir, ["commit", "-q", "-m", "Start the weather service"], "mo", "2026-12-01");
  // Replay the history in date order: each issue, then each comment, as its own commit by its author.
  const events: Array<{ date: string; who: string; msg: string; apply: () => void }> = [];
  for (const i of issues) {
    const all = shape.files(i);
    const issueFile = all[0]!;
    if (shape.name === "a-one-file") {
      events.push({ date: i.date, who: i.by, msg: `Issue: ${i.title}`, apply: () => write(dir, issueFile[0], front(i)) });
      i.comments.forEach((c, n) => events.push({
        date: c.date, who: c.author, msg: `Comment on ${i.slug}`,
        apply: () => write(dir, issueFile[0], front(i) + i.comments.slice(0, n + 1).map((x) => `\n## ${x.author} · ${x.date}\n\n${x.text}\n`).join("")),
      }));
    } else {
      events.push({ date: i.date, who: i.by, msg: `Issue: ${i.title}`, apply: () => write(dir, issueFile[0], issueFile[1]) });
      all.slice(1).forEach(([rel, text], n) => events.push({ date: i.comments[n]!.date, who: i.comments[n]!.author, msg: `Comment on ${i.slug}`, apply: () => write(dir, rel, text) }));
    }
  }
  events.sort((x, y) => x.date.localeCompare(y.date));
  for (const e of events) {
    e.apply();
    git(dir, ["add", "-A"], e.who, e.date);
    git(dir, ["commit", "-q", "-m", e.msg], e.who, e.date);
  }
  console.log(`${shape.name}: ${execFileSync("git", ["rev-list", "--count", "HEAD"], { cwd: dir }).toString().trim()} commits`);
}
