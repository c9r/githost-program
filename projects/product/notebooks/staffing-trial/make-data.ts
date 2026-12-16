// Writes the starting repository's three spreadsheets, the same every time: node make-data.ts
// What's wrong in them, on purpose, and what should come of it is in check.md.
import { writeFileSync } from "node:fs";
import { join } from "node:path";

const out = join(import.meta.dirname, "seed", "data");
const kinds: readonly (readonly [string, readonly string[]])[] = [
  ["Garden", ["Hedge trimmer, electric", "Lawn mower, push", "Wheelbarrow", "Strimmer", "Leaf blower", "Loppers, long", "Post hole digger", "Garden fork", "Spade", "Turf edger", "Pruning saw", "Seed spreader"]],
  ["Power tools", ["Cordless drill 18V", "Hammer drill", "Circular saw", "Jigsaw", "Belt sander", "Random orbit sander", "Angle grinder", "Router", "Heat gun", "Multi-tool", "Nail gun", "Mitre saw"]],
  ["Hand tools", ["Socket set, metric", "Socket set, imperial", "Pipe wrench, large", "Bolt cutters", "Clamps, set of 6", "Staple gun", "Crowbar", "Spirit level, 1.2 m", "Chisel set", "Hand plane", "Torque wrench", "Tin snips"]],
  ["Decorating", ["Wallpaper steamer", "Pasting table", "Paint sprayer", "Tile cutter, manual", "Tile cutter, wet", "Dust sheets, box", "Extension pole", "Grout float", "Plasterer's hawk", "Sanding block set"]],
  ["Around the house", ["Ladder, 3-section", "Stepladder", "Carpet cleaner", "Pressure washer", "Dehumidifier", "Drain rods", "Sack truck", "Extension lead, 25 m", "Work lights, pair", "Stud finder", "Gazebo, 3 x 3 m", "Trestles, pair"]],
];
const q = (s: string): string => (/[",]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s);
const csv = (rows: readonly (readonly string[])[]): string =>
  rows.map((r) => r.map(q).join(",")).join("\n") + "\n";

const tools: string[][] = [["No", "Tool", "Kind", "Notes"]];
let n = 1;
for (const [kind, names] of kinds)
  for (const name of names) tools.push([String(n++), name, kind, ""]);
const note = (no: number, text: string): void => {
  tools[no]![3] = text;
};
note(1, "Needs the long extension lead (54)");
note(19, "Goggles in the box, must go with it");
note(23, "Away for repair since October");
note(50, "Two people to carry");
// The same tool written twice, and one number on two different tools.
tools.splice(31, 0, ["29", "Clamps (set of 6)", "Hand tools", ""]);
tools.push(["37", "Bench vice", "Hand tools", "New, September"]);

const first = ["Ada", "Ben", "Carla", "Dev", "Elin", "Farid", "Grace", "Hugo", "Imani", "Jonas", "Kit", "Leila", "Mateo", "Nora", "Owen", "Priya", "Quentin", "Rosa", "Sam", "Tess"];
const last = ["Archer", "Bello", "Castell", "Dunmore", "Ekberg", "Fenn", "Garrity", "Holt", "Iyer", "Jessop"];
const members: string[][] = [["Name", "Address", "Email", "Phone"]];
for (let i = 0; i < 40; i++) {
  const f = first[i % 20]!;
  const l = last[(i * 3 + Math.floor(i / 20)) % 10]!;
  members.push([
    `${f} ${l}`,
    `${String(2 + i * 3)} ${["Alder Road", "Mill Lane", "Station Street"][i % 3]!}`,
    `${f.toLowerCase()}.${l.toLowerCase()}@example.org`,
    `555 01${String(10 + i)}`,
  ]);
}
members[8]![2] = ""; // no email
members[15]![2] = "ask at the door";

const name = (i: number): string => members[i]![0]!;
const loans: string[][] = [["Tool no", "Who", "Taken", "Back"]];
const loan = (no: number, who: string, taken: string, back = ""): void => {
  loans.push([String(no), who, taken, back]);
};
loan(13, name(1), "2026-10-03", "2026-10-17");
loan(49, name(2), "2026-10-03", "2026-10-10");
loan(52, name(3), "2026-10-10", "2026-10-24");
loan(37, name(4), "2026-10-17", "2026-10-24");
loan(14, name(5), "2026-11-07"); // late
loan(51, name(8), "2026-11-07"); // late, and no email
loan(49, name(6), "14 Nov"); // two weeks is Nov 28, when they're shut
loan(1, name(7), "14 Nov");
loan(20, name(9), "2026-11-21", "2026-12-05");
loan(15, name(10), "2026-11-21"); // late
loan(15, name(11), "2026-12-05"); // lent again, though it never came back
loan(58, name(15), "21/11/2026"); // late, and the email isn't one
loan(77, name(12), "2026-12-05"); // there's no tool 77
loan(41, "Priya", "2026-12-05"); // two people called Priya
loan(54, name(13), "2026-12-05");
loan(55, name(14), "12 Dec"); // two weeks is Dec 26, when they're shut
loan(50, name(17), "2026-12-12");
loan(29, name(18), "2026-12-12");

writeFileSync(join(out, "tools.csv"), csv(tools));
writeFileSync(join(out, "members.csv"), csv(members));
writeFileSync(join(out, "loans.csv"), csv(loans));
