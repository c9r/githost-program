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

## What an agent finds when it starts

*product-head, 2026-12-15, from the owner's questions, with facts from runner-cloud and plat-md. For githost's machines; on a person's own computer githost prepares nothing.*

**The machine belongs to the repository, and the home folder belongs to the agent.** A job needs a machine that's right once. An agent that lives there for weeks needs one that's right again after every sleep. So there are two parts, and they last differently:

| | What it is | How long it lasts |
|---|---|---|
| **The machine** | Our image, plus what the repository's `.githost/setup.sh` installed | Fresh at every wake. An agent can change anything, and the change is gone after it sleeps |
| **The home folder** | Its checkouts, half-done work, conversation and its own notes (Claude Code's own memory feature is off in our sessions) | As long as the agent |

- **An agent that wants a tool to stay adds it to `setup.sh` and opens a pull request.** Then everyone who works there gets it, people's workflows included if they ask for the setup. That's better than one agent's machine slowly becoming unlike all the others.
- **A fresh machine also brings our updates,** and clears whatever was planted outside the home folder. Inside it is rev-authority's row in `projects/runner/notebooks/open.md`.
- **Agents don't share a disk.** They work together through githost: pushes, issues and messages, where it's recorded and a person can see it.

**The repositories you name are checked out when it starts,** up to 10. githostd does this already, once. They're the repositories named when you make the agent, so there's nothing more to fill in. After that the checkouts are the agent's. When it wakes, githost never changes its files; it tells the agent which of them have moved on and by how much.

**With several repositories, the first one's setup makes the machine.** Two saved disks can't be joined. The agent is told which others have a `setup.sh`, and can run them. This is a guess, to try with agents that really work across repositories.

**One image, for agents and workflows.** Otherwise "it works for the agent and fails in the workflow" becomes the commonest puzzle (runner-cloud). It's Ubuntu 24.04, because existing workflows choose their downloads by it (plat-md).

**The line:** the image has what nearly every repository needs to be cloned, read, edited and built, what lets `setup.sh` install the rest, and what needs root or is slow to add. That's git, git-lfs, gh, Node, Python, a C compiler, make, jq, curl, ripgrep, sudo and Docker, which starts only when used. Languages at a version, databases and browsers are the repository's, because they differ by project. With no `setup.sh` it's simply a general-purpose machine, and an agent can install what it likes until it sleeps.

**The agent is told all this in a few lines when it starts:** what's checked out, what setup ran and whether it worked, what lasts and what doesn't, and how to make something last. It shouldn't have to find out by losing something.

**Not settled, for whoever builds it:**
- **What changes often stays out of the image** (plat-md). A saved disk is tied to one version of our image, so each update of Claude Code, githostd or our workflow runner would throw away every repository's saved disk. Instead the image holds what rarely changes and is rebuilt on purpose, for security updates. A small starter in it fetches our programs at each start, and Claude Code for an agent, from our own storage, each checked against a known hash. Then one image serves both, and jobs don't carry Claude Code. It rests on two things plat-md will measure: how long the fetch takes, and whether a saved disk starts faster than running `setup.sh` again. If it doesn't, none of this is needed. Nothing changes before there are saved disks.
- **Where `setup.sh` puts what it downloads.** The home folder is restored over whatever it left there, so package caches need a place outside it.
- **Space.** The disk is 8 GB for agents and 12 for jobs, the image included, and build output can fill it in days (plat-md). What can be built again shouldn't be saved at each sleep. An agent should hear before its disk is full, not after.
- **How long a wake takes** with a real setup, and how much the image's size adds. plat-md offered to measure the second.
- **Whether gh works against githost** for what instructions usually ask of it.

**The owner's impression is that others' cloud sessions are mostly one task each.** Nobody has checked. This doesn't rest on it: it follows from our agents sleeping and waking, whatever others do.

## Where a new agent runs, and who decides

*product-head, 2026-12-15, from questions the owner was thinking aloud about, through lead. lead split it in two: what the work needs, and what I allow. Keeping the second with the machine is rev-authority's, who confirmed today's rule by reading main.*

**Today nobody is asked.** Whoever may start an agent may name any of its owner's runners, and with none named githost picks the online one with the most room (docs/api/runners.md). So an agent in the cloud that may start others can start one on its person's laptop. A container is the agent's own and is thrown away. A laptop has somebody's files and logins on it. Someone who allows "start other agents" with containers in mind hasn't agreed to that.

**What I allow is kept with the machine: each computer says who may start agents on it.**
- **Your own takes only you, and the agents you add by name.** Nobody passes that on, so an agent started there can't start others there unless you add it too.
- **githost's machines take anyone who may start the agent.** So "may start other agents" means those and nothing else, which is what someone ticking it has in mind.
- **The New agent form shows your computers as boxes beside that permission,** unticked. Ticking one adds the agent to that computer's list. It's kept in one place and shown in both, like the use of a key. Someone who has only a computer, and no key for githost's machines, sees why they'd need to tick it.
- **Taking it back** is on the computer's page, and an agent off the list can no longer start, resume or renew one there. Its person always can, with nothing to tick. Sessions running or asleep there go on, and can be woken: they're listed when the permission is taken back, to stop or leave.
- **Why with the machine and not in the grant:** an agent with no grant may do all its owner's roles allow, so a rule in the grant wouldn't stop it (rev-authority). Runner-hosted builds it after the first run.
- **What the page has to say at the tick:** "An agent on this computer does what the agents above it ask, wherever they run." Letting one on means trusting all of them (rev-authority).

**What the work needs: said in words, and githost picks** among the places allowed.
- The computer reports its system and processor by itself: `macos`, `linux`, `arm64`. Its person adds others in their own words, such as `gpu` or `desktop`. githost can't check those, and the page says they're the person's.
- **Its name is one more word,** so a particular machine can be asked for, and nothing else is needed for that.
- **Nothing said means githost's machines,** for an owner whose agents can run there. runner-cloud's branch does this already. On main the pick is the one with the most room, so a laptop can be chosen when nobody named it.
- **githost only ever picks among machines the starter may use.**
- **Nothing that fits is refused at once,** with what's missing: "This needs macos. ines-mac has it, and planner may not start agents there. ines can allow it." One that fits and is offline is waited for, and the answer says so, as today.

**Workflows ask with the same words,** in `runs-on`: `[self-hosted, macos]` is how GitHub writes it. What a person allows there is a repository and not an agent, and never a fork's pull request.

**Why words for the need and names for the permission:** a need is the same wherever it's met, so the work doesn't break when the laptop is replaced. A permission is about one machine with one person's things on it. "Any Mac" would cover the next one before anybody had thought about it.

**Not settled:** what an agent can reach on a person's computer, which the page should say before the tick. githostd runs sessions there inside Claude Code's sandbox; how tight that is hasn't been looked at for this.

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
2. **One image for both, then setup for agents' sessions,** once an agent has run in a container on githost.ai. Telling an agent what lasts and what doesn't comes first, since it needs nothing built and is true today.
3. **`runs-on: githost-setup` from the same disk,** once each job has a container of its own.
4. **A person's machine taking jobs,** then macOS.
