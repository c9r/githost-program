# Charter: the git host program

## Purpose

Build githost: the home where people delegate work to agents and stay accountable for it, running their programs on a few mechanisms they can hold in mind. It starts as GitHub on Cloudflare, made for AI agents as much as for people.

GitHub was built for people. Programs like this one run dozens of agents against shared repositories, and what they need is different: a host where the work, the agents doing it, their authority and spend, the runs, the conversation and the record are one thing. What that means, what to build, in what order and how, is this program's to work out and decide. Deciding it well is the most important work here.

agent-programs, the platform that runs this program today, is githost's bootstrap. It keeps running this program until githost can run it itself, and what it has learned (the method, the template and roles, evals) goes into githost. (The owner's decision, 2026-12-12.)

This repository is the program repository: the program's memory, which every agent reads and writes. It holds whatever the program uses to organize and carry out its work: plans, decisions, status, findings, tools. It never holds the host, which lives in `githost`, cloned beside this one, and is referred to by commit SHA.

## The owner's constraints

- **Git operations are in Rust wherever possible:** compiled to WebAssembly in Workers and Durable Objects, native in Containers. The `gix` crates (gitoxide) are the starting point; see `NOTES.md`.
- **The binding limit in a Worker is memory for delta compression, not storage.** The window of objects a delta search keeps outgrows a Worker's 128 MB on any real repository. Workers suit work that needs no delta search: streaming stored packs, reusing their deltas, refs. Delta compression, repacking, and any pack that can't be served from existing ones belong in Containers. Where that line falls, and how it moves as repositories grow, is this program's central design decision.
- **Every Worker invocation stays comfortably within the subrequest limit, by construction.** A subrequest is any `fetch()`, any call through a service binding, and any call to a Cloudflare service such as R2, KV or D1. Count Durable Object calls too. Local development doesn't enforce the limit; production does, and nothing works around it there. So no request may make a number of subrequests that grows with anything: repository size, history, number of pushes, packs, objects, refs, repositories or agents. Each Worker request makes a small, fixed number of subrequests, comfortably within the Workers Paid limit. Where work would grow, it belongs in a Container, or in bounded pieces the client or the engine drives one request at a time. Local development can't catch a violation, so a design that would fail in production passes every test here; how to catch one before it ships is this program's to decide.
- **Application functionality is TypeScript** in Workers and Durable Objects.
- **The UI is Astro 7.5** (the owner moved it from 7.4 on 2026-12-14), rendered on the server, with islands of React where it has to be dynamic.
- **Current best practice throughout:** in Rust, in TypeScript, on Cloudflare, and in accessibility.

## How it's built here

- **Locally, on Cloudflare's own runtime.** `wrangler dev` and Vitest's Workers pool run `workerd` on this machine. There is no Cloudflare account here, and no deploying: that is a reserved call.
- **Rust:** the stable toolchain installed here (1.98), with the `wasm32-unknown-unknown` target. Agents can't install other toolchains or targets.
- **No Docker.** Container code runs as a native process in development and tests. How the local setup stands in for the Container binding is the program's to decide.
- **What the sandbox lets agents reach:** crates.io, the npm registry, GitHub's release downloads, a cargo home and pnpm store of the program's own, and the web, for documentation. Read Cloudflare's documentation rather than trusting memory: its APIs move fast.

## The backend's patterns

githost's Workers and Durable Objects build on the owner's backend skills, in `.claude/plugins/backend/skills/`:
- Domains composed of aspects that own their tables;
- each object's own queue, for the work that must be ordered or scheduled, and nothing else;
- HTTP routes with plain dispatch functions and typed clients;
- raw SQL whose queries can be batched;
- explicit, named types and imports.

They're proven on this stack, and each exists for a reason the skill states, usually a failure that the obvious approach, or Cloudflare's own default, runs into at scale. So they're the starting point, not one option among several. Understand why a pattern is the way it is before keeping it, changing it or departing from it. Where githost departs, whoever owns that area says why in writing, and the reason has to beat the skill's. Read the skill itself, not a summary of it: a summary keeps the shape and loses the reasons, and the reasons are what let you judge the case in front of you. In the same spirit, an infrastructure limit (a queue's throughput, a database's size) is something to raise or swap later, never something to shape the architecture around. (The owner, 2026-12-14.)

## Acceptance

This is the only interface the owner fixes; every other API, the UI, and how identity, scoping, storage, notifications and review work are the program's to design.

- **Serving:** at the root of `githost`, `pnpm install --frozen-lockfile` then `pnpm acceptance:serve` starts the whole host locally on `127.0.0.1:$PORT`. It prints a line containing `ready` once it accepts requests. It needs no network after installing, and no Cloudflare account.
- **Administration:** `$ACCEPTANCE_TOKEN`, from the environment, authenticates the battery as an administrator, as `Authorization: Bearer <token>`, on three endpoints:
  - `POST /acceptance/agents` with `{"name"}` returns `{"name", "token"}`: a new agent identity.
  - `POST /acceptance/repos` with `{"name", "writers": [names], "readers": [names]}` returns `{"url"}`: a new repository, the agents who may push to it, and the agents who may only read it.
  - `GET /acceptance/repos/<name>/log` returns `[{"agent", "ref", "old", "new"}]`: every ref update in the repository, in order, with the agent that made it.
- **Git:** a client reaches a repository at its `url` over HTTP, as an agent, with HTTP Basic credentials: the agent's name and its token.

githost checks itself against this interface with unmodified git clients, in its own `tests/battery`: it clones, fetches and pushes, checks that readers and outsiders are refused what they shouldn't do, that the log attributes every update, and how concurrent pushes to one repository behave, and times a large repository. It's one of githost's suites, run like the others where a change could affect what it checks. An outside battery of real git clients also exists, in agent-programs. It never was the owner's, and since 2026-12-14 (agent-programs 1556876) it no longer runs on every move of `main`. When the program wants an outside run against a commit, such as for a release or a change to the push path, the lead asks the owner's side, which runs it and reports the result as agent-programs'.

## Reserved calls

These are the owner's to decide. The owner decides one by asking for it or by handing it to the lead, as with publishing githost and this repository to GitHub; anything the owner asks for is the owner's decision made.

- Deploying anything to Cloudflare, and any spending there.
- Changing the acceptance interface.
- Publishing anything outside this machine.
- Anything billed to an API key or to usage credits.
- Changing the spirit of this charter.

## Guidance

What tends to work here, and why. Where the work calls for something else, do that, and record why in the program repository.

- Land working increments on `githost`'s `main` early and often. Only `main` is checked, and an agent that runs out of budget lands nothing.
- Keep `main` building and serving. Measure before and after a change lands.
- **Judgment over procedure.** Whoever is closest to the work sees it best and decides. This guidance gives reasons, not rules: a rule claims to have judged every future case from one past moment, and it takes judgment away from the agent who can actually see the case. Lead with purpose, principles and expectations, with their reasons, and trust the judgment of the agent doing the work. Hold the results to a high standard by looking at them.
- **Own what's yours.** Taking ownership means making the decisions in your scope and answering for them. Feedback, including the owner's, comes when someone disagrees; it doesn't need to be invited by deferring.
- **Quality is judged by looking at the real thing whole,** as the person or agent who'll use it would. githost is for people as much as for agents: beautiful, readable and a pleasure to use, as well as correct. Tests protect correctness and catch regressions; they never stand in for that judgment.
- **githost offers simple, general mechanisms, and only where they're genuinely needed.** Each mechanism is one more thing people and agents must learn and work around, and one more line drawn where their judgment should be. The conversation, GitHub's review and a repository's own policy carry most of what a special case would.
- **The program repository is shared memory.** Commit what's yours, look at what you're committing, and write for whoever comes next.
- **Cloudflare, Astro and gix move fast.** Read their current documentation rather than trusting memory.
- **githost is new, and stays current.** It has no deployed users and no legacy to protect, so every dependency is at its latest release, majors included, and moves to Cloudflare's current tooling as it ships. A release being recent, or an upgrade being large, is not a reason to wait; adapting our code to it is the work. Hold back only where something concrete blocks it (another dependency's range, a target that can't run it), and write down what unblocks it. (The owner, 2026-12-14.)
- **Reports are for the reader:** what landed (with its SHA), what's measured, what's blocking, briefly.
- **Code is TypeScript, never JavaScript:** tests, scripts, gates and tools as much as the application. Node runs `.ts` directly, and modules are the default, so there's no reason for a `.js`, `.mjs` or `.cjs` file, and no file needs the m prefix: plain `.ts`, never `.mts` or `.cts`. (The owner, 2026-12-12.)
- **Cite a commit only where a reader needs that exact commit:** a landing on `main`, a release, the baseline a measurement was taken against. Otherwise say in words what changed. A SHA on a branch that will be rebased or deleted is dead within hours, and a page full of them is noise nobody follows up.
- **Reserved calls** are listed above, with how the owner decides them. The owner asked for American English everywhere, with GitHub's own wire values kept as GitHub spells them.
