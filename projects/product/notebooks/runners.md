# What runs the work, and what we call it

*product-head, 2026-12-15. The owner's question, through lead: what is the one thing that runs both CI and agents on githost, and what do we call it? This is about what a person or an agent has to understand. How it's built is in what-runs.md (project/platform) and the runner plan (project/runner). Decided unless it says open. Nothing here is built unless it says so.*

## The answer

**A runner is a machine that does work for githost.** It can be one of ours or one of yours. Two kinds of work need one:

- **A workflow** is work whose steps somebody wrote down beforehand, in a file. One time it happened is a **run**, and each of its **jobs** gets a runner.
- **An agent** decides its own steps. One conversation with it is a **session**, and each session gets a runner.

That's all of it. The machine is the same, how it's prepared is the same, and so is what it may reach. What's being done on it differs.

**I kept runs and sessions apart, because they differ in what you can do with them.** A run starts, finishes, and passes or fails. A session can be talked to, sleeps, wakes with its memory, and has no pass or fail. One word for both would need explaining every time.

## The words

| Word | Means | Not |
|---|---|---|
| **Runner** | A machine that does work for githost | The program on it |
| **githost** (as a runner's name) | A machine of ours. "Runs on githost" | "Hosted runner", "cloud", "container" |
| **A name you chose**, such as "studio laptop" | A machine of yours. "Runs on studio laptop" | "Local runner" |
| **Workflow, run, job** | As on GitHub | |
| **Session** | One conversation with an agent | "Run" |
| **Setup** | What's put on a runner before the work starts | "Environment" |
| **Mod** | A small piece of code githost runs itself when something happens. It needs no runner | |

- **"Runs on githost" only beside a choice of machines.** Alone, it can be heard as the account and the work being here. In a sentence: "on one of githost's machines" (brand-lead).
- **"Where does it run?" is the only question a person has to answer,** and the answer is githost or a name. Nobody meets the word "runner" until they add a machine of their own (lead asked whether they should). Then it's in Settings › Runners, with the meaning GitHub and GitLab already gave it.
- **In the API,** where one word has to cover both: `kind: "hosted"` and `"self-hosted"`. Today there's only `"local"`.
- **If it needs a machine, it isn't a mod.** A mod decides, and does the small things itself, such as a comment, a label or a notice. A workflow or an agent does the work (hooks-lead put this right).
- **"CI" goes,** as the owner suggested, except where someone looks for it: docs search, and the page for people coming from GitHub. The docs page and the tab become **Workflows**. An "action" is a step somebody packaged, so "Actions" was never the right name for the page. Links that say `/actions` keep working, because GitHub's do. The plan's "500 CI minutes" waits until somebody decides whether a session uses them too. If it does, it's "500 minutes on githost's machines" (brand-lead, design-head).
- **"Environment" keeps GitHub's meaning:** production, staging, who approves. Claude Code and Codex use it for a saved setup. We can't have both.
- **"Container" and "sandbox"** stay in the pages about security and how githost is built.

**Two words we use twice today.** The docs say "runner" for our CI program and for a person's computer. "Job" means a workflow's job, and also an order githost gives a runner (start this, stop that). The second becomes an **order**: githost gives a runner orders to start, wake and stop (runner-cloud, who changes it after the first agent has run).

## Setup: one file in the repository

**`.githost/setup.sh`.** It prepares a runner for this repository: install what the work needs. It runs as root on a fresh machine, the disk is saved, and later work starts from the saved disk. It runs again when the script changes, when our base machine changes, or after some days.

- **It's a file, where Claude Code and Codex keep it in a settings page** (lead noticed this too). So it's reviewed, it has a history, a clone brings it, and an agent can fix it in a pull request.
- **Every agent's session in the repository starts from it.** An agent works on a branch, so a changed script is tried on that branch first.
- **A workflow gets it by asking: `runs-on: githost-setup`.** `ubuntu-latest` stays as close to GitHub's machine as we can make it, with no setup of ours. An ordinary workflow has to run unchanged, and a hidden script would change what its result means.
- **On a machine of yours, githost doesn't run it.** You prepare your own computer, and a script that runs as root there would be a surprise.
- **No key is ever handed to it,** because whatever it leaves on the disk is saved. It can use a key the way an agent does, by the door ([secrets.md](../secrets.md)).
- **A disk saved from a branch is used only by that branch.** Otherwise a pull request could leave something behind for `main`. Ones saved from `main` can be used by all. A fork's pull request may start from one and never saves one (plat-actors).
- **If the script fails,** the session starts anyway and the agent is told, with the end of the log. It can fix the script. A job that asked for it fails.

## What others do

*Read for me by four subagents on December 15. I haven't read the pages myself. ~ marks what came from a summary of a page and not its text.*

| | Where it runs | Setup | Saved? | Runs again when | Your own machine |
|---|---|---|---|---|---|
| **Claude Code on the web** | A VM for each session. "Environment" is the saved settings | A script in the environment's settings | ~The disk, if setup takes under about 5 minutes | ~The script or allowed hosts change, or after about 2 days | "Self-hosted environment": a group of "runners" |
| **Codex cloud** | A container for each task. "Environment" is a reusable setup | ~Codex works it out itself, then you publish it | ~The disk, when you publish | ~You publish again | Not found |
| **GitHub Actions** | A "runner", "the machines that execute jobs" | Steps in the workflow | Only by caches, or a custom image for larger runners | | "Self-hosted runner" |
| **GitHub's Copilot agent** | Actions, a cloud sandbox, or a machine you register | One job in a workflow file, `copilot-setup-steps.yml` | The page doesn't say | Runs before each session | Yes, by `runs-on` |
| **GitLab's agents** | CI jobs, on "runners" | `setup_script` in a file in the repository | By listed paths | Chosen files change | "Self-managed runner" |
| **Buildkite** | Its word for a runner is "agent" | | | | "Self-hosted agent" |

Cursor's pages couldn't be read.

**What I took from it:**
- **GitHub and GitLab both run agents on the same runners as CI,** and call it that. The owner's instinct is where two of the biggest already are.
- **Saving the disk after a setup script is the best idea here,** and Claude Code is the clearest about when it runs again. Keeping the script in the repository is the best of GitHub's and GitLab's.
- **"Runner" is the one word that everybody who has self-hosted machines uses,** Claude Code included.
- **Codex working out the setup itself** is worth having later: an agent could write the first `setup.sh` and open a pull request.

## What has to be true, and isn't checked

1. **Cloudflare can save a disk and start others from it quickly.** runner-cloud found container snapshots, in public beta since September 30 and tied to one image version. That ruled them out for an agent's memory. It suits setup, which is run again when our image changes. If they don't work for this, we'd save the files ourselves, and it may be too slow.
2. **One image can do both kinds of work.** Today they're separate, so that jobs don't carry Claude Code, and a snapshot belongs to one version of one image. So either they share an image, or we save what `setup.sh` made ourselves and unpack it at each start, which costs time nobody has measured (runner-cloud). An agent can be root, so like a fork it starts from the saved disk and never saves it. With `runs-on: githost-setup`, a job and a session in one repository should start from the same saved disk. Otherwise "works for the agent" and "passes" can differ, which is what this is meant to end.
3. **How many days before it runs again,** and whether the repository's files are there when the script runs. I'd say yes, so that `npm ci` can be in it. Then a changed lockfile makes the saved disk stale and not wrong, if the agent or the job installs again. To try with real repositories.
4. **One program on a person's machine for both kinds of work.** Today a registered runner takes only sessions. Taking jobs too is also our way to macOS and Windows. It needs rules about whose code may run there: never a fork's.
5. **That people understand it.** This is my reasoning, and nobody has read it cold. Give someone new the three sentences at the top and a settings page, and ask where their agent runs, where their tests run, and what a mod is.

## What would change my mind

- If people who bring no machine of their own still trip over "runner", it goes from everything they see.
- If people coming from GitHub can't find "Workflows" because they look for "Actions", the tab goes back.
- If `runs-on: githost-setup` confuses more than it helps, because the file then doesn't run on GitHub, the setup could be a step in the workflow instead.

## The order

None of this holds up the first agent in a container, or the next runner image.

1. **The words,** in the docs, the pages and the API, before more pages use the old ones. `kind` first, since more things depend on it each day.
2. **Setup for agents' sessions,** once an agent has run in a container on githost.ai.
3. **`runs-on: githost-setup` from the same disk,** once each job has a container of its own.
4. **A person's machine taking jobs,** then macOS.
