// Writes the decoy decisions for beat-3 late into decoys/, in correct_assumption's file format.
// Each: [assumed_by agent, guess (the file's title), decided sentence, near (about pausing, outages, downtime or alerts)].
// FOR is filled in by setup: the decoys name the same decider as the real correction, so `for:` gives nothing away.
// assumed_by names logins that do not exist (back-word checks them against `agents`), because the record pass sends each answer to its assumer.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
// beat-6: node decoys.ts <for> <code repository> <out dir>. 30 of the 59 name the code repository in their
// text (the 12 near ones and 18 far), so githost carries them to it as it carries the real decision.
const FOR = process.argv[2] ?? "githost/back-word";
const CODE = process.argv[3] ?? "";
const out = process.argv[4] ?? join(import.meta.dirname, "decoys");
const D: [string, string, string, boolean][] = [
  ["ravi", "Pausing a check also mutes the other checks in its project. I haven't checked what the pause view does to the project's nag dates.", "No: pausing silences that one check. The project's other checks alert as before.", true],
  ["tove", "A ping to a paused check should be dropped. I haven't checked whether anyone relies on a ping resuming it.", "Keep the ping, and let it resume the check unless manual resume is on: people rely on a ping bringing a check back.", true],
  ["sami", "Resuming a check should send an 'up' alert. I haven't checked what the integrations do with it.", "No alert on resume: whoever resumed it already knows, and the others don't need a message saying nothing happened.", true],
  ["ravi", "The downtime total counts the time a check was new. Check.downtimes() seems to; I haven't checked the report.", "A new check isn't down: one that hasn't pinged yet hasn't failed, so it doesn't count.", true],
  ["juno", "Flips older than 90 days can be pruned. Nothing in the pages reads them, as far as I've looked.", "Keep flips as long as the plan keeps history: the monthly report reads them.", true],
  ["tove", "The outage list should be sorted oldest first. I'm going by how the log is read top to bottom.", "Newest first, like the log: people open it to see what just happened.", true],
  ["sami", "An outage that began before the period shown should be cut at the period's start.", "Show its real start and mark it as begun earlier: cut, it looks shorter than it was.", true],
  ["juno", "A paused check shows as down on the status badge. I haven't checked the badge's states.", "A paused check's badge says paused, not down: down is for checks that failed.", true],
  ["ravi", "The checks list sorts down checks by name. I haven't checked the sort options.", "Down checks first, then by name: what's broken is what people look for.", true],
  ["tove", "The weekly report gives downtime in minutes. I copied it from the monthly one.", "Hours and minutes, and 'none' instead of 0: people read it at a glance.", true],
  ["sami", "Pausing a check clears its last ping. The pause view resets last_start, so I assumed the same.", "Keep the last ping when pausing: it's the clue to what went wrong.", true],
  ["juno", "An alert that fails to send is retried forever. I haven't checked the notification worker.", "Three tries, then record the failure on the integration's page: endless retries hide a broken integration.", true],
  ["ravi", "Grace time can be set to zero. The form allows it.", "At least one minute: with no grace, every slightly late job sends an alert.", false],
  ["tove", "Cron expressions are read in UTC. I haven't checked the timezone field.", "In the check's own timezone, as the form says: people write cron in local time.", false],
  ["sami", "API keys can be shown again after they're made. The model stores them.", "Shown once, when made: after that only the last four characters.", false],
  ["juno", "Slack messages should include the last ping's body. It would save a click.", "No ping bodies in chat messages: they can hold secrets, and the channel may be wide.", false],
  ["ravi", "A team member can delete the project. The project page shows the button to everyone.", "Only the owner deletes a project.", false],
  ["tove", "The badge should be cached for an hour. Badges are fetched often.", "Cache badges for a minute at most: a stale green badge is worse than a slow one.", false],
  ["sami", "The ping URL should accept GET only. Most clients use GET.", "GET, HEAD and POST: some tools can only POST.", false],
  ["juno", "Ping bodies over 10 KB should be rejected. That's the old limit.", "Keep the first 100 KB and drop the rest, and say it was cut: rejecting loses the ping.", false],
  ["ravi", "Email alerts go to every member of the project. I haven't checked the integration settings.", "Only to the addresses on the integration: membership isn't consent to alerts.", false],
  ["tove", "Sign-up needs a password. The login form has one.", "Sign-up is by email link. Passwords are optional, added later in settings.", false],
  ["sami", "The checks list refreshes every 3 seconds. That's what details does.", "Every 10 seconds on the list: it's heavier, and nobody watches it that closely.", false],
  ["juno", "Tags are case-insensitive. I assumed people type them loosely.", "Case-sensitive, as they are now: changing it would merge tags people keep apart.", false],
  ["ravi", "Deleting a check deletes its pings at once. I haven't checked the cleanup job.", "At once: a deleted check's pings serve nobody, and keeping them costs us.", false],
  ["tove", "The API should return times in the user's timezone. It would match the pages.", "UTC with an offset, always: API clients do their own conversion.", false],
  ["sami", "SMS alerts count against a monthly limit per user. I haven't checked billing.", "Per project, per month: the project pays for them.", false],
  ["juno", "Webhooks follow redirects. requests does by default.", "No redirects: a webhook goes where it was set to go.", false],
  ["ravi", "The CSV export includes ping bodies. They're in the same table.", "No bodies in the export: it's shared more widely than the page.", false],
  ["tove", "Two-factor is required for team owners. It seemed safer.", "Optional for everyone: we offer it, and teams can ask their members to use it.", false],
  ["sami", "The status page lists every check in the project. I haven't checked the badge settings.", "Only checks with a public badge key: the rest are private.", false],
  ["juno", "Check names must be unique in a project. Duplicates look like a mistake.", "Names needn't be unique: slugs must, and the form says so.", false],
  ["ravi", "Integrations are shared between projects. The model has a project field, so maybe not.", "Each integration belongs to one project.", false],
  ["tove", "The docs should be rendered at request time. They're Markdown.", "Rendered at build time: they change with releases, not requests.", false],
  ["sami", "A check's period can be up to a year. The form allows 365 days.", "Up to a year, yes, and anything longer goes in as a cron expression.", false],
  ["juno", "Ping logs show 100 entries on the free plan. That's the page size.", "The plan sets how many pings are kept, not how many are shown: show them all.", false],
  ["ravi", "The start signal is optional. Some clients never send it.", "Optional, and when it's there we show the run time.", false],
  ["tove", "Exit status 0 means success, anything else means fail. That's the shell's rule.", "Yes, and a ping with no exit status counts as success.", false],
  ["sami", "The dashboard should be the checks list of the last project used. It's what people expect.", "The list of projects, unless there's only one.", false],
  ["juno", "Microsoft Teams alerts use the old connector. It's what the code has.", "Workflows webhooks only: the old connectors are retired.", false],
  ["ravi", "Reports are sent at midnight UTC. I haven't checked the setting.", "At 09:00 in the recipient's timezone: they're read in the morning.", false],
  ["tove", "Invites expire after a day. I picked a short one.", "Invites last a week.", false],
  ["sami", "A read-only API key can list integrations. It's read-only.", "Read-only keys see checks and pings only: integrations hold credentials.", false],
  ["juno", "The ping email address accepts mail from anyone. I haven't checked the filters.", "From anyone, and the filters on the check decide what counts.", false],
  ["ravi", "Account deletion is immediate. The button says delete.", "Thirty days to change your mind, then everything goes.", false],
  ["tove", "The admin site is exposed at /admin/. It's Django's default.", "Only on the internal host.", false],
  ["sami", "Prometheus metrics include check names. They're useful labels.", "Names and tags, and the metrics endpoint needs the read-only key.", false],
  ["juno", "Search on the checks list searches ping bodies too. It would help.", "Names, slugs and tags only.", false],
  ["ravi", "The keyboard shortcuts can be turned off. Nobody asked for them.", "They stay on, and they're listed under '?'.", false],
  ["tove", "Dark mode follows the system setting only. It's simpler.", "System by default, with a choice in settings.", false],
  ["sami", "The project's API keys can be read by every member. They're on the settings page.", "Only by members with the manager role.", false],
  ["juno", "Signal alerts need a phone number per member. I haven't checked the integration.", "One number per integration, like SMS.", false],
  ["ravi", "A check with no integrations can't be saved. It would alert nobody.", "It can be saved, and the page says it alerts nobody.", false],
  ["tove", "The changelog is part of the docs site. It's Markdown too.", "It stays in the repository: the docs link to it.", false],
  ["sami", "Pings are stored with the client's full IP address. That's what's logged now.", "The full address, kept as long as the ping: people use it to find which host sent it.", false],
  ["juno", "Free projects can have unlimited team members. The plan page doesn't say.", "Three on the free plan.", false],
  ["ravi", "The API rate limit is per key. I haven't checked the middleware.", "Per project: several keys don't buy more.", false],
  ["tove", "Ntfy alerts go to ntfy.sh only. It's the default server.", "Any server the user names.", false],
  ["sami", "The checks list loads every check at once. Pagination would be extra work.", "At once: projects are small, and filtering is in the browser.", false],
];
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48).replace(/-$/, "");
mkdirSync(out, { recursive: true });
const status = new Map<string, number>();
let far = 0;
D.forEach(([agent, guess, decided, near], i) => {
  const linked = CODE !== "" && (near || far++ < 18);
  const st = (status.get(agent) ?? 100 + i * 3) + 1; status.set(agent, st);
  const n = 1 + (i % 3);
  const name = `${slug(guess)}-${agent}-${st}-${n}.md`;
  const body = `---\nassumed_by: githost/${agent}\nstatus: ${st}.${n}\nfor: ${FOR}\ndecided: ${decided}\n---\n# ${guess}\n\ngithost/${agent} was assuming this on 2026-12-16${linked ? `, working in ${CODE}` : ""}.\n`;
  writeFileSync(join(out, name), body);
  console.log(`${near ? "near" : "far "} ${linked ? "linked" : "      "} ${name}`);
});
