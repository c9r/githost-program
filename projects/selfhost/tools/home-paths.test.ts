// The record's noHomePaths rule (.githost/register.ts), run as a push runs it: node --test home-paths.test.ts
// Names are joined in, so this file has no home path of its own for the rule to refuse.
import assert from "node:assert/strict";
import { test } from "node:test";
import { register } from "../../../.githost/register.ts";

type Change = { path: string; old?: string; new?: string; binary?: boolean };
let judge: (changes: Change[]) => boolean = () => false;
(register as (on: unknown) => void)((_event: string, _options: unknown, hook: (...a: unknown[]) => { refuse?: string } | undefined) => {
  judge = (changes) => hook({}, { changes }, () => undefined)?.refuse !== undefined;
});
const refused = (line: string) => judge([{ path: "a.md", new: `before\n${line}\nafter` }]);
const mac = `/${"Users"}/ann`, linux = `/${"home"}/ann`, web = `/${"home"}/doc`;

for (const line of [
  `${mac}/x`, `(\`${linux}/x\`)`, `file://${mac}/x`, `C:${mac}/x`, `HOME=${linux}/`,
  `-I${mac}/include`, `-L${linux}/lib`, `-v${mac}/x:/x`, `"failed\\n${mac}/x"`, `"failed\\n${linux}/x"`,
  `http://localhost:5173/@fs${linux}/x`, `http://127.0.0.1:8080${linux}/x`, `https://example.com/@fs${linux}/x`,
  `https://example.com${mac}/x`, `https://example.com/?file=${linux}/x`,
  `https://example.com${web}/a and ${linux}/x`, `https://example.com/${"home"}${mac}/x`, `https://example.com/${"home"}${linux}/x`,
]) test(`refused: ${line}`, () => assert.equal(refused(line), true));

for (const line of [
  `[theory](https://fossil-scm.org${web}/trunk/www/bugtheory.wiki)`, `https://example.com/a/b${web}/c`,
  "~/.config/githost", "projects/selfhost/STATUS.md", "/Users/<name>/x",
]) test(`passes: ${line}`, () => assert.equal(refused(line), false));

test("a line that was there before passes", () =>
  assert.equal(judge([{ path: "a.md", old: `${mac}/x`, new: `${mac}/x\nmore` }]), false));
