// The enrollment token: the credential that makes and replaces the program's agents on githost.ai. It's
// read from the file ENROLL_TOKEN_FILE names, holding a line `ENROLL_TOKEN=…`, and from nowhere else.
// The program's secrets folder (~/.config/githost) is readable by every agent here, so a token kept
// there could make any of them an agent of its choosing: this refuses one there, and says so
// (selfhost-lead, 2026-12-15). A rehearsal's throwaway token may be, for an instance on this machine.
import { lstatSync, readFileSync, realpathSync } from "node:fs";
import { homedir } from "node:os";
import { isAbsolute, join } from "node:path";

/** The file, checked; `api` is the address the token will be sent to. */
export function enrollFile(api: string): string {
  const file = process.env.ENROLL_TOKEN_FILE ?? "";
  if (!isAbsolute(file)) throw new Error("set ENROLL_TOKEN_FILE to the full path of the file that holds ENROLL_TOKEN=…, where only you can read it");
  const st = lstatSync(file, { throwIfNoEntry: false });
  if (st === undefined) throw new Error(`ENROLL_TOKEN_FILE: there's no ${file}`);
  if (!st.isFile()) throw new Error(`ENROLL_TOKEN_FILE: ${file} isn't a plain file`);
  if ((st.mode & 0o077) !== 0) throw new Error(`ENROLL_TOKEN_FILE: others can read ${file}: chmod 600 it`);
  const local = ["127.0.0.1", "localhost"].includes(new URL(api).hostname);
  let shared = join(homedir(), ".config/githost");
  try {
    shared = realpathSync(shared);
  } catch {
    // No such folder here: nothing can be in it.
  }
  if (!local && realpathSync(file).startsWith(`${shared}/`)) throw new Error(`ENROLL_TOKEN_FILE: every agent can read ${shared}. Keep the token somewhere only you can, and replace this one`);
  return file;
}

/** The token in `file`. Never print it. */
export function enrollToken(file: string): string {
  const t = readFileSync(file, "utf8").split("\n").find((l) => l.startsWith("ENROLL_TOKEN="))?.slice("ENROLL_TOKEN=".length).trim() ?? "";
  if (t === "") throw new Error(`no ENROLL_TOKEN in ${file}: the credential that makes the program's agents goes there`);
  return t;
}
