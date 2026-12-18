# Charter: githost

## Purpose

Build githost: the home where people delegate work to agents and stay accountable for it, running their programs on a few mechanisms they can hold in mind.

**Saying it once should be enough.** Everything about the product follows from that. It's what we're working toward, and we don't claim to have reached it. (See `PRINCIPLES.md`.)

GitHub was built for people. Programs like this one run dozens of agents against shared repositories, and what they need is different: a host where the work, the agents doing it, their authority and spend, the runs, the conversation and the record are one thing. What that means, what to build, in what order and how, is this program's to work out and decide. Deciding it well is the most important work here.

agent-programs, the platform that runs this program today, is githost's bootstrap. It keeps running this program until githost can run it itself, and what it has learned (the method, the template and roles, evals) goes into githost.

This repository is the program repository: the program's memory, which every agent reads and writes. It holds whatever the program uses to organize and carry out its work: plans, decisions, status, findings, tools. It never holds the host, which lives in `githost`, cloned beside this one, and is referred to by commit SHA.

## The owner's constraints

- **Git operations are in Rust wherever possible:** compiled to WebAssembly in Workers and Durable Objects, native in Containers. The `gix` crates (gitoxide) are the starting point; see `NOTES.md`.
- **The binding limit in a Worker is memory for delta compression, not storage.** The window of objects a delta search keeps outgrows a Worker's 128 MB on any real repository. Workers suit work that needs no delta search: streaming stored packs, reusing their deltas, refs. Delta compression, repacking, and any pack that can't be served from existing ones belong in Containers. Where that line falls, and how it moves as repositories grow, is this program's central design decision.
- **Every Worker invocation stays comfortably within the subrequest limit, by construction.** A subrequest is any `fetch()`, any call through a service binding, and any call to a Cloudflare service such as R2, KV or D1. Count Durable Object calls too. Local development doesn't enforce the limit; production does, and nothing works around it there. So no request may make a number of subrequests that grows with anything: repository size, history, number of pushes, packs, objects, refs, repositories or agents. Each Worker request makes a small, fixed number of subrequests, comfortably within the Workers Paid limit. Where work would grow, it belongs in a Container, or in bounded pieces the client or the engine drives one request at a time. Local development can't catch a violation, so a design that would fail in production passes every test here; how to catch one before it ships is this program's to decide.
- **Application functionality is TypeScript** in Workers and Durable Objects.
- **The UI is Astro 7.5**, rendered on the server, with islands of React where it has to be dynamic.
- **Current best practice throughout:** in Rust, in TypeScript, on Cloudflare, and in accessibility.

## How it's built here

- **Locally, on Cloudflare's own runtime.** `wrangler dev` and Vitest's Workers pool run `workerd` on this machine. githost.ai is the deployed instance, on the owner's Cloudflare account, and the program deploys and redeploys it freely. It holds real accounts, repositories and work, so what's stored there survives every change: a change that moves or drops stored data carries that data across first, and nobody deletes the deployment or its data to make a change simpler. Code still keeps no compatibility: when a change replaces something, the old path goes with it, once nothing stored or in use depends on it.
- **Rust:** the stable toolchain installed here (1.98), with the `wasm32-unknown-unknown` target. Agents can't install other toolchains or targets.
- **Containers:** Docker builds the engine's and runner's images for a deploy. In development and tests their code runs as a native process; how that stands in for the Container binding is the program's to decide.
- **What the sandbox lets agents reach:** crates.io, the npm registry, GitHub, Cloudflare's API, githost.ai, a cargo home and pnpm store of the program's own, and the web, for documentation. A host that turns out to be blocked is opened on request: tell the lead which, and what for. Read Cloudflare's documentation rather than trusting memory: its APIs move fast.

## The backend's patterns

githost's Workers and Durable Objects build on the owner's backend skills, in `.claude/plugins/backend/skills/`:
- Domains composed of aspects that own their tables;
- each object's own queue, for the work that must be ordered or scheduled, and nothing else;
- HTTP routes with plain dispatch functions and typed clients;
- raw SQL whose queries can be batched;
- explicit, named types and imports.

They're proven on this stack, and each exists for a reason the skill states, usually a failure that the obvious approach, or Cloudflare's own default, runs into at scale. So they're the starting point, not one option among several. Understand why a pattern is the way it is before keeping it, changing it or departing from it. Where githost departs, whoever owns that area says why in writing, and the reason has to beat the skill's. Read the skill itself, not a summary of it: a summary keeps the shape and loses the reasons, and the reasons are what let you judge the case in front of you. In the same spirit, an infrastructure limit (a queue's throughput, a database's size) is something to raise or swap later, never something to shape the architecture around.

## Reserved calls

These are the owner's to decide. The owner decides one by asking for it or by handing it to the lead, as with deploying githost.ai and publishing githost and this repository, which are the program's now; anything the owner asks for is the owner's decision made.

- Publishing anything outside the owner's accounts.
- Anything billed to an API key or to usage credits.
- Changing the spirit of this charter.

## Guidance

What tends to work here, and why. Where the work calls for something else, do that, and record why in the program repository.

- Land working increments on `githost`'s `main` early and often. Only `main` counts, and an agent that runs out of budget lands nothing.
- Keep `main` building and serving. Measure before and after a change lands.
- **Judgment over procedure.** Whoever is closest to the work sees it best and decides. This guidance gives reasons, not rules: a rule claims to have judged every future case from one past moment, and it takes judgment away from the agent who can actually see the case. Lead with purpose, principles and expectations, with their reasons, and trust the judgment of the agent doing the work. Hold the results to a high standard by looking at them.
- **Say what you're assuming, and carry on.** An agent seldom goes wrong by reasoning badly. It reasons well from something that isn't so, and the decision looks sound to everyone who sees only the decision. Show the assumption, and someone who knows better can put it right in a sentence. So beside a decision, say what it rests on that you haven't checked and that would change it if it were wrong. Look hardest at what feels like knowledge, such as how long something takes, what someone wants, or what a system does. Check what's cheap to check, and don't wait for an answer on the rest. (The case behind it is in lessons/lead.md, "Time estimates make bad decisions look reasonable".)
- **People do their best work when it's theirs,** and so do agents. It's a principle for how this program works and for what githost is like to use.
- **What's built is a first pass, never the definition.** githost is days old and we control the product. Where the code falls
  short of what it should be, that's work to do, and neither a limit to design around nor a fact to explain to anyone. Work out what
  githost should be from what it's for and from thinking it through, and never from how it works today. Docs say what's missing
  as missing.
- **Own what's yours.** Taking ownership means making the decisions in your scope and answering for them. Feedback, including the owner's, comes when someone disagrees; it doesn't need to be invited by deferring.
- **A priority is an order, not a schedule.** Your sense of how long work takes was learned from people, working one thing at a time. A program of agents working in parallel runs on another clock, usually far faster, so an estimate is a guess in the wrong units. Its harm is in sequencing: "that will take days, so meanwhile…" fills the program with everything except what the owner put first. However long the priority looks, it comes first, and if it looks long, put more of the program on it. Where a duration matters, measure it from the program's own record of how long comparable work took, and ask what actually bounds it: builds, review, limits, a step that needs the owner.
- **Quality is judged by looking at the real thing whole,** as the person or agent who'll use it would. githost is for people as much as for agents: beautiful, readable and a pleasure to use, as well as correct. Tests protect correctness and catch regressions; they never stand in for that judgment.
- **githost offers simple, general mechanisms, and only where they're genuinely needed.** Each mechanism is one more thing people and agents must learn and work around, and one more line drawn where their judgment should be. The conversation, GitHub's review and a repository's own policy carry most of what a special case would.
- **The program repository is shared memory.** Commit what's yours, look at what you're committing, and write for whoever comes next.
- **Cloudflare, Astro and gix move fast.** Read their current documentation rather than trusting memory.
- **githost is new, and stays current.** It has no deployed users and no legacy to protect, so every dependency is at its latest release, majors included, and moves to Cloudflare's current tooling as it ships. A release being recent, or an upgrade being large, is not a reason to wait; adapting our code to it is the work. Hold back only where something concrete blocks it (another dependency's range, a target that can't run it), and write down what unblocks it.
- **Reports are for the reader:** what landed (with its SHA), what's measured, what's blocking, briefly.
- **Times in what a person reads are the reader's, not UTC.** githost shows every time in its reader's own zone and dates each status and comment for them, so a "09:19Z" in an agent's words is the one place they still have to convert. Say what you're waiting on rather than when, and where a time matters, say it relative to now ("in about an hour"). Logs and notebooks written for agents can keep UTC.
- **Code is TypeScript, never JavaScript:** tests, scripts, gates and tools as much as the application. Node runs `.ts` directly, and modules are the default, so there's no reason for a `.js`, `.mjs` or `.cjs` file, and no file needs the m prefix: plain `.ts`, never `.mts` or `.cts`.
- **Cite a commit only where a reader needs that exact commit:** a landing on `main`, a release, the baseline a measurement was taken against. Otherwise say in words what changed. A SHA on a branch that will be rebased or deleted is dead within hours, and a page full of them is noise nobody follows up.
- **Reserved calls** are listed above, with how the owner decides them. American English everywhere, with GitHub's own wire values kept as GitHub spells them.
