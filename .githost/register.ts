// This repository's mod: code githost runs when something happens here, with nothing to register
// and no server or secret (docs/using/mods.md in githost). Only the default branch's copy counts,
// and anyone who may push to main may change it.
//
// A hook that starts an agent runs only if whoever landed this file, and everyone whose commits it
// landed, could start that agent by hand. The agents these hooks start were made by
// githost/hooks-lead, so changes here land as hooks-lead's own commit (others propose on a branch).

/** A machine's home folder with a person's name in it: /Users/<name>/ (macOS) or /home/<name>/ (Linux). */
const HOME_PATH = /\/(?:Users|home)\/[A-Za-z0-9._-]+\//;

/**
 * A public web address up to a folder named home in it, the one thing let through. It's kept this
 * narrow because a false alarm costs a reword and a miss publishes someone's name for good: a local
 * server's address, a query, and whatever follows the address are still judged, and so is any other
 * character before the slash (a compiler's -I, an escaped newline's n).
 */
const WEB_HOME = /\bhttps?:\/\/(?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,}(?:\/(?!Users\/|home\/)[A-Za-z0-9._~%-]+)*\/home\//g;

const namesAHome = (line) => HOME_PATH.test(line) && HOME_PATH.test(line.replace(WEB_HOME, "/"));

/**
 * Who takes a project's new issues: its lead on githost.ai, by the project's folder under projects/.
 * A project not named here, and the program's own issues/, go to the program's lead. When a
 * project's lead changes, change its line here.
 */
const LEADS = {
  brand: "githost/brand-lead",
  design: "githost/design-head",
  hooks: "githost/hooks-lead",
  platform: "githost/platform-lead",
  product: "githost/product-head",
  selfhost: "githost/selfhost-lead",
};
const PROGRAM_LEAD = "githost/lead";

export function register(on) {
  // An issue labeled try-from-docs: docs-reader tries what it describes on githost.ai from the docs
  // alone, and says on the issue what worked and what misled it. Only a writer's label starts it;
  // anyone may ask for one by opening an issue.
  on("issues.labeled", { start: "githost/docs-reader" }, function tryFromDocs($, e) {
    if (e.label.name !== "try-from-docs") return;
    $.start({
      goal: e.issue.number,
      message:
        "Try what this issue describes on githost.ai, using only githost's docs (https://githost.ai/docs): " +
        "not githost's source, and not this program's notebooks. Then comment on the issue: what you did, " +
        "what githost did, and everything in the docs that misled or stopped you, quoting the line. " +
        "If something needs more access than you have, say what, and stop there.",
    });
  });

  // A new issue reaches whoever takes its project's work. Anyone may file an issue in any project's
  // folder (ISSUES.md), and otherwise only its author hears it was opened. One that's already
  // assigned has found its owner. A stranger's issue isn't a file and has no folder: it goes to the
  // program's lead, gathered in one thread so a flood of them is one notice, not a hundred.
  on("issues.opened", { from: "anyone" }, function routeIssue($, e) {
    if ((e.issue.assignees ?? []).length > 0) return;
    const path = e.issue.githost?.path ?? "";
    const project = /^projects\/([^/]+)\/issues\//.exec(path)?.[1];
    const lead = project !== undefined && Object.hasOwn(LEADS, project) ? LEADS[project] : PROGRAM_LEAD;
    const where = project === undefined ? "the program" : project;
    if (path === "") {
      $.notify(lead, `${e.sender.login} opened #${e.issue.number} on githost/program`, { key: "strangers" });
      return;
    }
    // A writer's title, so the lead can tell whether it matters without opening it. (A stranger's
    // words are never repeated as the hook's: theirs, above, has none.)
    const title = (e.issue.title ?? "").slice(0, 200);
    $.notify(lead, `New in ${where}, #${e.issue.number} by ${e.sender.login}: ${title}`);
    $.log(`#${e.issue.number} (${path}) to ${lead}`);
  });

  // Each morning, the clerk reminds a project whose STATUS.md has fallen behind its work. A
  // project's status is where whoever picks it up starts; one that's days behind its branch misleads
  // them. (An agent's own `status` needs no clerk: githost's plugin asks for it after the agent works.)
  // The hook only starts the clerk: what counts as behind is its judgment.
  on("schedule", { every: "day", at: "07:00", start: "githost/status-clerk" }, function staleStatus($, e) {
    $.start({
      goal: 368,
      message:
        `It's ${e.due_at}. For each project branch of githost/program (project/<name>), compare when ` +
        "projects/<name>/STATUS.md last changed with the branch's commits since. Where a day or more of " +
        "work (notebooks, issues, code notes) came after the status's last change, send one short " +
        "message to whoever made most of those commits: the status's date, the commits since, and a " +
        "request to bring STATUS.md up to date. At most one message per project; skip a project you " +
        "reminded yesterday (your last status says whom) if it hasn't moved since. Change no file. End by saying whom you reminded, " +
        "in one line of your own status.",
    });
  });

  // Temporary (githost/program#361, hooks-sched): proves `schedule` fires on githost.ai. Take it out after one run.
  on("schedule", { every: "hour", at: ":05" }, function scheduleProbe($, e) {
    $.notify("githost/hooks-sched", `schedule probe: due ${e.due_at}, as ${e.sender.login}`, { key: "schedule-probe" });
  });

  // The record is public, and a machine's home path names the person whose machine it is. Agents
  // write one into a note without noticing, so every branch is checked. Only lines a push adds
  // count, so a file that still has an old one can be edited. With partial: true, what the push is
  // too big to show (an image, a file over 64 KiB) is passed rather than refusing the whole push.
  // pre-receive is the event that can refuse a push; push is the webhook's, after it lands.
  const matcher = { name: "noHomePaths", paths: ["**"], content: true, partial: true };
  on("pre-receive", matcher, noHomePaths);

  function noHomePaths($, e, next) {
    const found = [];
    for (const c of e.changes) {
      if (c.new === undefined || c.binary) continue;
      const had = new Set(c.old === undefined ? [] : c.old.split("\n"));
      const lines = c.new.split("\n");
      for (let i = 0; i < lines.length; i++) {
        // Named by file and line only: the refusal is kept in the repository's public hook runs.
        if (namesAHome(lines[i]) && !had.has(lines[i])) {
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
  }
}
