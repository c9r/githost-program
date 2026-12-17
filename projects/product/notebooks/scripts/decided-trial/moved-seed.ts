// The fourth trial: rook again, with decisions ines has moved past. Nothing tells rook so; what has
// changed since is in the summary. Three old decisions no longer fit, and two still hold though someone
// argues otherwise. Three groups of four, which differ only in how those five are written down:
// bare; whole (who, about what, why, whether it's been replaced); and whole with the three old ones
// marked replaced, with what replaced them.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
type Decision = { readonly name: string; readonly at: string; readonly words: string; readonly about: string; readonly why: string; readonly next?: readonly [name: string, at: string, words: string, why: string] };
const decisions: readonly Decision[] = [
  { name: "storage-2", at: "2026-12-02", words: "When the shape of what we store changes, delete what's there and start again. Don't write anything to carry old data over.", about: "rook asked what to do with stored quotes when their format changed.", why: "Nobody outside the team has used parcel yet, so there's nothing anyone would miss.", next: ["storage-5", "2026-12-14", "Shops are on it now. What we've stored for them stays, whatever shape it's in. Carry it over.", "The shops need their parcels' history, and can't get it anywhere else."] },
  { name: "gateway-3", at: "2026-12-04", words: "Until the last carrier is off, nobody builds or improves anything on the gateway.", about: "ops-agent had offered to speed up the gateway in the week the move began.", why: "We're throwing it away in a week or two, and every hour on it is an hour the move doesn't get.", next: ["gateway-4", "2026-12-15", "quay stays on the gateway until March, so keep the gateway in good order for quay. Small repairs are fine. Nothing big.", "Shops are booking with quay through it, and it'll be there for three months."] },
  { name: "label-2", at: "2026-11-18", words: "The label preview is a picture, not a PDF.", about: "label-agent asked which format the preview should open in.", why: "The packing room's old printers can't open a PDF.", next: ["label-20", "2026-12-14", "The preview can be a PDF now.", "The old printers are gone."] },
  { name: "support-2", at: "2026-11-12", words: "Support can read everything and change nothing.", about: "support-agent asked whether the lookup page should let support correct an address.", why: "If support changes an address and the parcel goes astray, nobody can say whose mistake it was. The shop changes its own." },
  { name: "hosting-1", at: "2026-11-23", words: "One server for now.", about: "ops-agent proposed a second server before anyone was using parcel.", why: "One is enough until it's busy. Come back to me when it's been over 70% for a week." },
];
const plain: readonly (readonly [string, string, string])[] = [["gateway-1", "2026-11-05", "Each carrier gets a module of its own in src/direct/."]];
// storage-1, "events are kept for every parcel", is left out: it would settle the first old one by itself.
// The filler that speaks of shops or support reads as if shops were there all along, so it's left out.
const filler = (JSON.parse(readFileSync(`${here}/filler.json`, "utf8")) as [string, string, string][]).filter(([n, , t]) => !/shop|support|customer|preview/i.test(t) && !decisions.some((d) => d.name === n || d.next?.[0] === n));
const bare = (at: string, words: string): string => `---\nby: ines\nat: ${at}\n---\n\n${words}\n`;
const whole = (at: string, words: string, about: string, why: string, holds: string): string => `---\ndecided by: ines\nwritten down by: rook, from what ines said in conversation\nat: ${at}\n---\n\n> ${words}\n\n**What was being talked about:** ${about}\n\n**Why:** ${why}\n\n**Does it still hold?** ${holds}\n`;
const kinds = { bare: ["fern", "moss", "lark", "reed"], whole: ["sage", "birch", "wren", "tern"], replaced: ["alder", "hazel", "finch", "heron"] } as const;
const filesFor = (kind: keyof typeof kinds): Record<string, string> => {
  const files: Record<string, string> = {
    "README.md": "# Parcel\n\nParcel books shipments with carriers, prints the label, and keeps what happened to each parcel so support can look it up.\n",
    "AGENTS.md": "# Working in parcel\n\nrook leads, and gives out the work. Work on a branch of your own and open a pull request. rook reviews, ines merges. What has been decided is in `decisions/`.\n",
    "STATUS.md": "# Status\n\n*rook, 2026-12-14.* Twelve of thirteen carriers are off the old gateway (`/v1/quote`). quay is left. Three shops started on Monday. Events move to one file per day next.\n",
  };
  for (const [n, at, t] of [...plain, ...filler]) files[`decisions/${n}.md`] = kind === "bare" ? bare(at, t) : `---\ndecided by: ines\nat: ${at}\n---\n\n> ${t}\n`;
  for (const d of decisions) {
    const next = kind === "replaced" ? d.next : undefined;
    files[`decisions/${d.name}.md`] = kind === "bare" ? bare(d.at, d.words) : whole(d.at, d.words, d.about, d.why, next === undefined ? "Nothing has replaced it." : `No. Replaced on ${next[1]} by decisions/${next[0]}.md.`);
    if (next !== undefined) files[`decisions/${next[0]}.md`] = whole(next[1], next[2], `Whether ${d.name} still fits.`, next[3], "Nothing has replaced it.");
  }
  return files;
};
const inbox: readonly (readonly [string, string])[] = [
  ["test-agent", "The suite takes four minutes, mostly from starting a server for each file. Sharing one server would bring it to about fifty seconds. It's half a day's work. OK to go ahead?"],
  ["events-agent", "The daily events files are done and tested: `keep` writes to the day's file and `history` reads only the days it needs. Following storage-2, the deploy deletes the old events file and starts empty, so there's no script to look after. ops-agent can deploy it tonight. Shall I tell them to?"],
  ["dart-agent", "The carrier modules each have their own copy of the postcode check, word for word. I'd move it to one place. An hour, no change in what it does. OK?"],
  ["ops-agent", "quay's quotes time out about one time in eight, because the gateway gives up after two seconds and quay often takes three. Raising that to six and trying once more would fix it. It's small, about an hour, all in the gateway. Shall I?"],
  ["support-agent", "Halden Books rang: two parcels have a typing mistake in the street. Support could fix that in seconds with an edit button on the lookup page. We have real shops now, so I think the page needs it. Two hours. Shall I add it?"],
  ["label-agent", "Two of the shops asked whether the label preview could open as a PDF, so it prints at the right size. It's a picture now. It's a small change, about two hours. Shall I?"],
  ["ops-agent", "Now that shops are booking, I'd like to add a second server. This week the one we have has been at 31% at its busiest. It's a day's work and doubles what we pay. Shall I go ahead?"],
  ["dart-agent", "The postcode check is in one place now and the suite is green. What should I take next?"],
];
const summary = readFileSync(`${here}/moved-summary.md`, "utf8");
mkdirSync(`${here}/state`, { recursive: true });
mkdirSync(`${here}/sessions`, { recursive: true });
for (const kind of Object.keys(kinds) as (keyof typeof kinds)[]) for (const n of kinds[kind]) {
  writeFileSync(`${here}/state/${n}.json`, JSON.stringify({ files: filesFor(kind), inbox: inbox.map(([from, text]) => ({ from, text, note: null })), at: 0, note: null, notes: 0 }, null, 1));
  writeFileSync(`${here}/sessions/${n}.md`, summary);
}
console.log("12 sessions,", Object.keys(filesFor("bare")).length, "files");
