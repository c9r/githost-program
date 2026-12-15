// The program's own push rules. githost runs them inside every push to this repository: see
// docs/using/hooks.md in githost. Only the default branch's copy counts, and an admin changes it.

/** A machine's home folder with a person's name in it: /Users/<name>/ (macOS) or /home/<name>/ (Linux).
 *  Not a web address or a relative path with a folder named home in it. */
const HOME_PATH = /(?<![\w.-])\/(?:Users|home)\/[A-Za-z0-9._-]+\//;

export function register(on) {
  // The record is public, and a machine's home path names the person whose machine it is. Agents
  // write one into a note without noticing, so every branch is checked. Only lines a push adds
  // count, so a file that still has an old one can be edited. With partial: true, what the push is
  // too big to show (an image, a file over 64 KiB) is passed rather than refusing the whole push.
  on("push", { name: "noHomePaths", paths: ["**"], content: true, partial: true }, function noHomePaths($, e, next) {
    const found = [];
    for (const c of e.changes) {
      if (c.new === undefined || c.binary) continue;
      const had = new Set(c.old === undefined ? [] : c.old.split("\n"));
      const lines = c.new.split("\n");
      for (let i = 0; i < lines.length; i++) {
        // Named by file and line only: the refusal is kept in the repository's public hook runs.
        if (HOME_PATH.test(lines[i]) && !had.has(lines[i])) {
          found.push(`${c.path}:${i + 1}`);
          break;
        }
      }
      if (found.length >= 10) break;
    }
    if (found.length === 0) return next(e);
    return {
      refuse: [
        "This repository is public, and a machine's home path names whose machine it is. Write the path",
        "with ~ (~/.config/githost) or relative to the repository (projects/selfhost/STATUS.md) instead:",
        ...found.map((f) => `  ${f}`),
      ].join("\n"),
    };
  });
}
