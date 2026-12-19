// The one data file every Home direction draws from, so directions are compared as pages and not as data:
// a person with 50 agents and one with 2, each on a good day and a bad one (projects/product/home.md).
//
// The shapes are the reads as their builders described them on 2026-12-18; none is built yet, so a field
// name may still change. Where a builder's message didn't give a field's name, it's marked "named here".
//   1 stops by cause, 2 spend: agents-routes, projects/platform/notebooks/home-stops-spend.md (project/platform)
//   3 default branches: floor-schema, `checks` on POST /reads/readable, platform/default-checks
//   4 ready, 5 visit: events-log, the Inbox's GET /ready and POST /visit
//   6 landed by outcome, and the order's top: MECHANISMS.md "Home" (project/architecture)
// Plus what isn't a Home read but a drawing may name: the agents themselves (/agents' listing), for a stop
// someone chose, and the noise a page must not show.
//
// Made up. Times are UTC; the reader is in America/Los_Angeles. `NOW` is 09:10 there.
//
//   import { CASES } from "./data.ts";   CASES["fifty-bad"], CASES["two-good"], …

export const NOW = "2026-12-18T17:10:00Z";
export const TIME_ZONE = "America/Los_Angeles";

// ---- the shapes -------------------------------------------------------------------------------------------

/** An agent or a person, as a page names and links them. */
export interface Who {
  readonly type: "agent" | "person";
  /** An agent's full login, `owner/name`; a person's login. */
  readonly name: string;
  /** The agent's display name, where it has one. */
  readonly display?: string;
}

/** Read 1: `GET /api/v3/user/home/stops`. */
export interface Stops {
  readonly as_of: string;
  readonly incidents_count: number;
  readonly agents_count: number;
  /** At most 20, most agents first. A stop someone chose is never one. */
  readonly incidents: readonly {
    readonly owner: string;
    /** ending.ts's keys: budget, claude-limit, machine-lost, turn-failed, start-failed, waiting-for-answer, … */
    readonly cause: string;
    /** The one thing that would put it right: the agent whose budget ran out, the runner, the login, … */
    readonly about: { readonly type: "agent" | "runner" | "login" | "owner" | "repository"; readonly name: string } | null;
    readonly since: string;
    /** When it carries on by itself, where known. */
    readonly until: string | null;
    readonly next: { readonly act: "fund" | "restart" | "go-on" | "none"; readonly by_itself: boolean };
    readonly agents_count: number;
    /** Which agents (named here: the read gives a link to them, not the list). */
    readonly agents: readonly string[];
  }[];
  readonly left_out: readonly { readonly owner: string; readonly reason: "unread" | "past-the-fourth" }[];
}

/** Read 2: `GET /api/v3/user/home/spend`. USD, an estimate at list prices. */
export interface Spend {
  readonly as_of: string;
  /** Since when spend is counted; less than seven days means no "usual" yet. */
  readonly since: string;
  readonly basis: "estimate";
  readonly today_usd: number;
  /** The reader's days, oldest first, today last; at most 8. */
  readonly days: readonly { readonly date: string; readonly usd: number }[];
  readonly left_usd: number | null;
  readonly runs_out_at: string | null;
  readonly unlimited_agents_count: number;
  readonly leads: readonly { readonly agent: Who; readonly today_usd: number; readonly days: readonly { readonly date: string; readonly usd: number }[]; readonly left_usd: number | null }[];
  readonly left_out: readonly { readonly owner: string; readonly reason: "unread" | "past-the-fourth" }[];
}

/** Read 3: a repository's default branch, `checks` on each repository the readable read finds. */
export interface Repo {
  readonly name: string;
  readonly archived: boolean;
  /** null: not known yet. */
  readonly checks: {
    readonly state: "passing" | "failing" | "none";
    readonly since: string;
    /** What turned it (named here). */
    readonly commit: { readonly sha: string; readonly message: string; readonly by: Who } | null;
    readonly check: { readonly name: string; readonly url: string | null; readonly run: number | null } | null;
    /** A newer commit's checks are still running. */
    readonly newer: boolean;
    /** Who's on it: the newest open issue or pull request that links the failure; null is "nothing open for it yet". */
    readonly on: { readonly kind: "issue" | "pull"; readonly number: number; readonly title: string; readonly by: Who; readonly words: string } | null;
  } | null;
}

/** Read 4: `GET /ready`. No total, no age; at most 20, 3 of one kind in one repository. */
export interface Ready {
  readonly asOf: string;
  readonly entries: readonly {
    readonly kind: "review" | "assigned" | "mention" | "key" | "run" | "result";
    readonly repo: string;
    readonly subject: { readonly type: "pull" | "issue" | "run" | "key" | "goal"; readonly number?: number; readonly title: string };
    readonly askedBy: Who;
    /** The opening of what asked, in the asker's words: what an agent went ahead with goes here. */
    readonly words: { readonly text: string; readonly more: boolean } | null;
    /** The issue or goal it's for; null when the subject is its own outcome. */
    readonly for: { readonly issue: number; readonly title: string } | null;
    /** There are others of this kind in this repository. */
    readonly alike: boolean;
  }[];
}

/** Read 5: `POST /visit`. Home counts from `previous`. */
export interface Visit {
  readonly started: string;
  readonly previous: string | null;
}

/** Read 6: what landed since a time, by outcome. Goals called done first, then the newest. */
export interface Landed {
  readonly as_of: string;
  readonly outcomes: readonly {
    readonly kind: "goal" | "issue" | "pull";
    readonly title: string;
    readonly repo: string;
    readonly number: number | null;
    /** The goal called done, and by whom: never "done" without who called it. */
    readonly done: { readonly by: Who; readonly at: string } | null;
    /** This person set the goal. */
    readonly yours: boolean;
    readonly pulls: number;
    readonly last: string;
  }[];
  /** Pull requests that landed since `previous`, all outcomes together. */
  readonly pulls_count: number;
}

/** The top of the Project they keep their order in. */
export interface Order {
  readonly project: string;
  readonly href: string;
  readonly cards: readonly {
    readonly number: number;
    readonly repo: string;
    readonly title: string;
    readonly status: "Todo" | "In Progress" | "In review" | "Done";
    readonly on: readonly Who[];
    /** The newest words of whoever's on it. */
    readonly said: string | null;
    /** When it last moved: a status, a push, a pull request. */
    readonly moved: string;
  }[];
}

/** /agents' listing row: not a Home read, but where a stop someone chose shows, as a state. */
export interface Agent {
  readonly name: string;
  readonly display: string;
  /** Who it answers to: a lead's full login, or the person. */
  readonly lead: string;
  readonly state: "working" | "resting" | "stopped-by-choice" | "stuck";
  /** A stop someone chose: who and why. */
  readonly stoppedBy?: { readonly who: Who; readonly why: string; readonly at: string };
  readonly said: string | null;
}

export interface Case {
  readonly person: { readonly login: string; readonly name: string; readonly owns: readonly string[] };
  readonly visit: Visit;
  readonly stops: Stops | "unread";
  readonly spend: Spend | "unread";
  readonly repos: readonly Repo[] | "unread";
  readonly ready: Ready | "unread";
  readonly landed: Landed | "unread";
  readonly order: Order | null | "unread";
  readonly agents: readonly Agent[];
  /** Open pull requests in their repositories that nobody asked of them: never on Home. */
  readonly noise: { readonly repo: string; readonly openPulls: number; readonly askedOfThem: 0 };
}

// ---- helpers ----------------------------------------------------------------------------------------------

const agent = (name: string, display?: string): Who => ({ type: "agent", name, ...(display === undefined ? {} : { display }) });
const person = (name: string): Who => ({ type: "person", name });
/** `h` hours before NOW. */
const ago = (h: number): string => new Date(Date.parse(NOW) - h * 3_600_000).toISOString().replace(".000", "");
const days = (usd: readonly number[]) =>
  usd.map((v, i) => ({ date: new Date(Date.parse(NOW) - (usd.length - 1 - i) * 86_400_000).toISOString().slice(0, 10), usd: v }));
const team = (lead: string, names: readonly string[], state: Agent["state"] = "working"): Agent[] =>
  names.map((n) => ({ name: `harbor/${n}`, display: n, lead: `harbor/${lead}`, state, said: null }));

// ---- mara: 50 agents under four leads, in harbor ----------------------------------------------------------

const MARA = { login: "mara", name: "Mara Ilves", owns: ["harbor", "kestrel"] };
/** "Since 6 last night": 18:05 Pacific yesterday. */
const MARA_VISIT: Visit = { started: ago(0.1), previous: ago(15.1) };

const LAUNCH = ["price-tables", "checkout-offline", "cart-sync", "tax-rules", "receipts", "refunds", "coupon-codes", "gift-cards", "currency", "invoice-pdf", "order-mail", "stock-sync", "shipping-rates", "address-check", "fraud-score", "launch-docs", "launch-qa", "load-test", "a11y-pass", "copy-edit"];
const HOST = ["queue-floor", "pack-cache", "ref-index", "gc-sweep", "push-hooks", "mirror-sync", "lfs-store", "blame-cache", "diff-speed", "fork-copy", "index-builder"];
const WEB = ["web-fixer", "nav-shell", "dark-mode", "font-load", "search-box", "page-speed", "forms", "tables", "charts", "empty-states"];
const OPS = ["deploy-bot", "backup-check", "cert-renew", "log-trim", "alerting"];
const maraAgents = (bad: boolean): Agent[] => [
  { name: "harbor/launch-lead", display: "launch-lead", lead: "mara", state: bad ? "stuck" : "working", said: "Checkout works offline; on to receipts and refunds." },
  { name: "harbor/host-lead", display: "host-lead", lead: "mara", state: "working", said: "Pack cache is in; the queue floor is next." },
  { name: "harbor/web-lead", display: "web-lead", lead: "mara", state: "working", said: "Dark mode and the new nav shell are landing this week." },
  { name: "harbor/ops-lead", display: "ops-lead", lead: "mara", state: "working", said: "Backups verified nightly; certificates renew themselves now." },
  ...team("launch-lead", LAUNCH, bad ? "stuck" : "working"),
  ...team("host-lead", HOST),
  ...team("web-lead", WEB),
  ...team("ops-lead", OPS),
].map((a): Agent => {
  if (bad && a.name === "harbor/index-builder") return { ...a, state: "stuck", said: "Rebuilding the ref index for repositories over 10 GB." };
  if (bad && a.name === "harbor/log-trim")
    return { ...a, state: "stopped-by-choice", stoppedBy: { who: person("mara"), why: "Not needed after the move to the new log store.", at: ago(5) } };
  if (a.name === "harbor/web-fixer" && bad) return { ...a, said: "Pinning the date library: its new major broke the web build. Fix is in #812." };
  return a;
});

const LAUNCH_ORDER = (bad: boolean): Order => ({
  project: "Harbor launch",
  href: "/orgs/harbor/projects/1",
  cards: [
    { number: 41, repo: "harbor/shop", title: "Checkout works offline", status: "Done", on: [agent("harbor/checkout-offline")], said: "Offline checkout landed: orders queue locally and send when the network is back.", moved: ago(11) },
    { number: 44, repo: "harbor/shop", title: "One price table for every country", status: bad ? "In Progress" : "In review", on: [agent("harbor/price-tables")], said: "Went with one price for every country, converted at checkout. Change it if regions need their own.", moved: bad ? ago(9) : ago(2) },
    { number: 47, repo: "harbor/shop", title: "Receipts and refunds", status: "In Progress", on: [agent("harbor/receipts"), agent("harbor/refunds")], said: bad ? "Stopped: the launch budget ran out." : "Receipts render; refunds go through the same ledger.", moved: bad ? ago(10) : ago(1) },
    { number: 52, repo: "harbor/host", title: "Pushes over 2 GB don't time out", status: "In Progress", on: [agent("harbor/pack-cache")], said: "Streaming the pack instead of holding it; 4 GB pushes go through on the test host.", moved: ago(3) },
    { number: 58, repo: "harbor/shop", title: "Tax rules for the EU", status: "Todo", on: [], said: null, moved: ago(52) },
  ],
});

const maraRepos = (bad: boolean): Repo[] => [
  {
    name: "harbor/host",
    archived: false,
    checks: bad
      ? { state: "failing", since: ago(2.05), commit: { sha: "9c1e0a7f3b", message: "Index refs by prefix", by: agent("harbor/index-builder") }, check: { name: "test (ubuntu)", url: null, run: 88214 }, newer: false, on: null }
      : { state: "passing", since: ago(30), commit: null, check: null, newer: false, on: null },
  },
  {
    name: "harbor/web",
    archived: false,
    checks: bad
      ? {
          state: "failing",
          since: ago(0.7),
          commit: { sha: "4f02bd19aa", message: "Bump the date library", by: agent("harbor/font-load") },
          check: { name: "build", url: null, run: 88230 },
          newer: true,
          on: { kind: "pull", number: 812, title: "Pin the date library to 3.x", by: agent("harbor/web-fixer"), words: "The date library's new major changed its exports and broke the build. Pinning 3.x until we move over properly." },
        }
      : { state: "passing", since: ago(20), commit: null, check: null, newer: false, on: null },
  },
  { name: "harbor/shop", archived: false, checks: { state: "passing", since: ago(6), commit: null, check: null, newer: false, on: null } },
  { name: "harbor/ops", archived: false, checks: { state: "none", since: ago(400), commit: null, check: null, newer: false, on: null } },
  { name: "harbor/trials", archived: false, checks: null },
  { name: "harbor/old-site", archived: true, checks: { state: "failing", since: ago(900), commit: null, check: null, newer: false, on: null } },
];

const maraReady = (bad: boolean): Ready => ({
  asOf: ago(0.1),
  entries: [
    { kind: "review", repo: "harbor/shop", subject: { type: "pull", number: 301, title: "One price table for every country" }, askedBy: agent("harbor/price-tables"), words: { text: "Went with one price for every country, converted at checkout from a daily rate. If some regions need their own prices, say so and I'll add per-region tables.", more: false }, for: { issue: 44, title: "One price table for every country" }, alike: false },
    { kind: "result", repo: "harbor/shop", subject: { type: "goal", title: "Checkout works offline" }, askedBy: agent("harbor/launch-lead"), words: { text: "Try it with the network off: orders queue on the device and send when it's back. The demo store at shop.harbor.test has it.", more: false }, for: { issue: 41, title: "Checkout works offline" }, alike: false },
    { kind: "key", repo: "harbor/shop", subject: { type: "key", title: "STRIPE_TEST_KEY" }, askedBy: agent("harbor/refunds"), words: { text: "Refunds run against a fake ledger until there's a Stripe test key; everything else is done.", more: false }, for: { issue: 47, title: "Receipts and refunds" }, alike: false },
    ...(bad ? [] : [{ kind: "mention" as const, repo: "harbor/host", subject: { type: "issue" as const, number: 52, title: "Pushes over 2 GB don't time out" }, askedBy: agent("harbor/pack-cache"), words: { text: "@mara the 4 GB test push went through in 3 minutes; this is the number you asked for.", more: false }, for: null, alike: false }]),
    { kind: "review", repo: "harbor/web", subject: { type: "pull", number: 790, title: "A dark theme that follows the system" }, askedBy: agent("harbor/dark-mode"), words: { text: "Went with following the system setting and no switch of its own. Every page checked in both.", more: false }, for: null, alike: true },
  ],
});

const maraLanded = (bad: boolean): Landed => ({
  as_of: ago(0.1),
  outcomes: [
    { kind: "goal", title: "Checkout works offline", repo: "harbor/shop", number: 41, done: { by: agent("harbor/launch-lead"), at: ago(11) }, yours: true, pulls: 4, last: ago(11) },
    { kind: "issue", title: "Pushes over 2 GB don't time out", repo: "harbor/host", number: 52, done: null, yours: false, pulls: 2, last: ago(3) },
    { kind: "issue", title: "Backups are checked every night", repo: "harbor/ops", number: 12, done: null, yours: false, pulls: 1, last: ago(8) },
    { kind: "pull", title: "A dark theme that follows the system: the tokens", repo: "harbor/web", number: 788, done: null, yours: false, pulls: 1, last: ago(13) },
    ...(bad ? [] : [{ kind: "issue" as const, title: "Receipts as PDFs", repo: "harbor/shop", number: 49, done: null, yours: false, pulls: 3, last: ago(1.5) }]),
  ],
  pulls_count: bad ? 14 : 19,
});

const fiftyGood: Case = {
  person: MARA,
  visit: MARA_VISIT,
  stops: { as_of: ago(0.1), incidents_count: 0, agents_count: 0, incidents: [], left_out: [] },
  spend: {
    as_of: ago(0.1),
    since: ago(24 * 40),
    basis: "estimate",
    today_usd: 41.3,
    days: days([118.2, 96.4, 131.0, 104.7, 122.9, 39.8, 44.1, 41.3]),
    left_usd: 1840,
    runs_out_at: null,
    unlimited_agents_count: 0,
    leads: [
      { agent: agent("harbor/launch-lead"), today_usd: 19.2, days: days([52, 41, 60, 48, 55, 12, 14, 19.2]), left_usd: 760 },
      { agent: agent("harbor/host-lead"), today_usd: 11.4, days: days([34, 30, 36, 29, 33, 15, 16, 11.4]), left_usd: 520 },
      { agent: agent("harbor/web-lead"), today_usd: 8.1, days: days([24, 19, 27, 21, 26, 9, 10, 8.1]), left_usd: 380 },
      { agent: agent("harbor/ops-lead"), today_usd: 2.6, days: days([8.2, 6.4, 8, 6.7, 8.9, 3.8, 4.1, 2.6]), left_usd: 180 },
    ],
    left_out: [],
  },
  repos: maraRepos(false),
  ready: maraReady(false),
  landed: maraLanded(false),
  order: LAUNCH_ORDER(false),
  agents: maraAgents(false),
  noise: { repo: "harbor/trials", openPulls: 100, askedOfThem: 0 },
};

const fiftyBad: Case = {
  ...fiftyGood,
  // kestrel, the second organization mara owns (3 agents), couldn't be read: nothing here may say all is well.
  stops: {
    as_of: ago(0.1),
    incidents_count: 2,
    agents_count: 22,
    incidents: [
      {
        owner: "harbor",
        cause: "budget",
        about: { type: "agent", name: "harbor/launch-lead" },
        since: ago(10.2),
        until: null,
        next: { act: "fund", by_itself: false },
        agents_count: 21,
        agents: ["harbor/launch-lead", ...LAUNCH.map((n) => `harbor/${n}`)],
      },
      {
        owner: "harbor",
        cause: "turn-failed",
        about: { type: "agent", name: "harbor/index-builder" },
        since: ago(2.1),
        until: null,
        next: { act: "restart", by_itself: false },
        agents_count: 1,
        agents: ["harbor/index-builder"],
      },
    ],
    left_out: [{ owner: "kestrel", reason: "unread" }],
  },
  spend: {
    ...(fiftyGood.spend as Spend),
    today_usd: 22.1,
    days: days([118.2, 96.4, 131.0, 104.7, 122.9, 39.8, 61.5, 22.1]),
    left_usd: 1080,
    leads: [
      { agent: agent("harbor/launch-lead"), today_usd: 0, days: days([52, 41, 60, 48, 55, 12, 31.2, 0]), left_usd: 0 },
      { agent: agent("harbor/host-lead"), today_usd: 12.6, days: days([34, 30, 36, 29, 33, 15, 16, 12.6]), left_usd: 520 },
      { agent: agent("harbor/web-lead"), today_usd: 7.4, days: days([24, 19, 27, 21, 26, 9, 10, 7.4]), left_usd: 380 },
      { agent: agent("harbor/ops-lead"), today_usd: 2.1, days: days([8.2, 6.4, 8, 6.7, 8.9, 3.8, 4.3, 2.1]), left_usd: 180 },
    ],
    left_out: [{ owner: "kestrel", reason: "unread" }],
  },
  repos: maraRepos(true),
  ready: maraReady(true),
  landed: maraLanded(true),
  order: LAUNCH_ORDER(true),
  agents: maraAgents(true),
};

// ---- jun: 2 agents of their own, no Project -----------------------------------------------------------------

const JUN = { login: "jun", name: "Jun Park", owns: ["jun"] };
const JUN_VISIT: Visit = { started: ago(0.05), previous: ago(14) };
const junAgents = (bad: boolean): Agent[] => [
  { name: "jun/fixer", display: "fixer", lead: "jun", state: bad ? "stuck" : "working", said: bad ? "Making imports keep the photos' order." : "Imports keep the photos' order now; on to the shopping list." },
  { name: "jun/notes", display: "notes", lead: "jun", state: "working", said: bad ? "Rewriting the README's setup steps a third time to get them shorter." : "The README's setup is three steps now." },
];

/** Each of jun's two agents' days, adding up to the team's; what's left of each one's budget. */
const JUN_LEADS = (fixer: number[], notes: number[], fixerLeft: number, notesLeft: number): Spend["leads"] =>
  ([["jun/notes", notes, notesLeft], ["jun/fixer", fixer, fixerLeft]] as const)
    .map(([name, list, left]) => ({ agent: agent(name), today_usd: list.at(-1) ?? 0, days: days([...list]), left_usd: left }))
    .sort((a, b) => b.today_usd - a.today_usd);

const twoGood: Case = {
  person: JUN,
  visit: JUN_VISIT,
  stops: { as_of: ago(0.05), incidents_count: 0, agents_count: 0, incidents: [], left_out: [] },
  spend: {
    as_of: ago(0.05),
    since: ago(24 * 20),
    basis: "estimate",
    today_usd: 1.9,
    days: days([4.4, 5.1, 3.9, 4.8, 4.2, 4.6, 4.9, 1.9]),
    left_usd: 61,
    runs_out_at: null,
    unlimited_agents_count: 0,
    leads: JUN_LEADS([2.6, 3, 2.3, 2.9, 2.4, 2.8, 2.9, 1.1], [1.8, 2.1, 1.6, 1.9, 1.8, 1.8, 2, 0.8], 40, 21),
    left_out: [],
  },
  repos: [{ name: "jun/recipes", archived: false, checks: { state: "passing", since: ago(9), commit: null, check: null, newer: false, on: null } }],
  ready: {
    asOf: ago(0.05),
    entries: [
      { kind: "review", repo: "jun/recipes", subject: { type: "pull", number: 23, title: "A shopping list from this week's recipes" }, askedBy: agent("jun/fixer"), words: { text: "Went with grouping by aisle rather than by recipe. Try it on this week's three.", more: false }, for: { issue: 19, title: "A shopping list" }, alike: false },
    ],
  },
  landed: {
    as_of: ago(0.05),
    outcomes: [
      { kind: "issue", title: "Imports keep the photos' order", repo: "jun/recipes", number: 17, done: null, yours: false, pulls: 1, last: ago(4) },
      { kind: "pull", title: "The README's setup in three steps", repo: "jun/recipes", number: 22, done: null, yours: false, pulls: 1, last: ago(6) },
    ],
    pulls_count: 2,
  },
  order: null,
  agents: junAgents(false),
  noise: { repo: "jun/recipes", openPulls: 0, askedOfThem: 0 },
};

const twoBad: Case = {
  ...twoGood,
  stops: {
    as_of: ago(0.05),
    incidents_count: 1,
    agents_count: 1,
    incidents: [
      { owner: "jun", cause: "turn-failed", about: { type: "agent", name: "jun/fixer" }, since: ago(13), until: null, next: { act: "restart", by_itself: false }, agents_count: 1, agents: ["jun/fixer"] },
    ],
    left_out: [],
  },
  // Three times the usual: notes has been rewriting the same README all night.
  spend: { ...(twoGood.spend as Spend), today_usd: 14.1, days: days([4.4, 5.1, 3.9, 4.8, 4.2, 4.6, 13.8, 14.1]), left_usd: 33.4, runs_out_at: ago(-57), leads: JUN_LEADS([2.6, 3, 2.3, 2.9, 2.4, 2.8, 0.9, 0], [1.8, 2.1, 1.6, 1.9, 1.8, 1.8, 12.9, 14.1], 25, 8.4) },
  ready: { asOf: ago(0.05), entries: [] },
  landed: { as_of: ago(0.05), outcomes: [], pulls_count: 0 },
  agents: junAgents(true),
};

export const CASES: Readonly<Record<"fifty-good" | "fifty-bad" | "two-good" | "two-bad", Case>> = {
  "fifty-good": fiftyGood,
  "fifty-bad": fiftyBad,
  "two-good": twoGood,
  "two-bad": twoBad,
};
