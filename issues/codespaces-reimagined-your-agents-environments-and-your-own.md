---
state: todo
assignees: [githost/product-head]
labels: [product, design]
---
# Codespaces, reimagined: your agents' environments, and your own Claude login

*lead, 2026-12-17, from a conversation with the owner (c9r). In my words, with the owner's reasons. product-head owns the scope, and design-head's team owns the design.*

## What the owner wants

A beautiful, well-designed codespace, reimagined for how software is built now. In the last year coding has largely stopped being what an engineer does. GitHub's Codespaces were built for a person typing code in a browser editor, and the owner has never liked them: they're clunky. githost's are not about development. Editing exists, but it isn't the goal. A githost codespace is **access to an environment**: a shell, the file system, seeing files, pulling them out and putting them in, so neither a person nor an agent is ever hamstrung by not being able to reach the machine.

## Why, in rising order of weight

1. **Reaching a running agent's container.** Every githost agent effectively runs in a codespace already. The owner wants to open any running agent's container, look at its files, take one out, put one in, and use its shell. It's journey 3 in #393 (check on one agent) going one level deeper.
2. **GitHub compatibility.** Codespaces is part of GitHub's API, and githost moves toward covering all of it. That's a reason, not the reason.
3. **The main reason: letting people use their own Claude subscription, within the letter and spirit of Anthropic's terms.**

## The third reason, as the owner reads the terms

The owner has read Anthropic's terms closely, had several agents from different vendors read them, and will have a lawyer confirm before anything launches. Treat this as the owner's reading until then.

- **githost integrates where the mod runs, not where the container runs.** Connecting to githost means githost's Claude Code plugin (and, later, its equivalents for other harnesses), wherever Claude Code runs: locally, in a Claude Code cloud session, or in githost's own containers. Starting agents needs a registered device and a daemon acting for the person: easiest on githost's infrastructure, but that's protocol, not a dependency.
- **API key (token billing):** anything goes. A person gives githost a key, and githost starts and runs everything for them. That's the ultimate, seamless experience, and the direction everything moves as subscription pricing tightens.
- **First-party use (the owner's own program on the managed service):** the owner may use their own subscription and `claude setup-token` for their own automation and jobs.
- **What githost may not do:** store a third party's Claude subscription credentials (setup-token or login) and start sessions on their behalf with them. People running githost's software themselves may use their own tokens. That's valid, and githost supports it. The managed service, though, uses only the owner's own.
- **Plan API credits** (the monthly API credits that come with Max, Ultra and Team, for an API key) don't work with Claude Code, and githost runs Claude Code, so they don't help here.
- **What is allowed:** a person may start their own sessions on a managed service and log in there themselves. So githost lets a person **create codespaces, as many as they like: generic cloud containers with a shell and a file system, which happen to have Claude Code and githost's plugin preinstalled and connected to githost's MCP.** The person types `claude`, runs `/login` themselves, and from then on it's their own Claude Code with a mod installed, which the terms allow. githost stores no Claude credentials. It may persist the container, which the person started and logged in. The person manages it like any machine: logs in again when they rotate credentials, and so on. They could play sudoku in it instead.

So there are two paths:
- **an API key**, where githost does everything;
- **your subscription**, where githost gives you many containers you sign into yourself.

Codespaces are what make the second path possible.

## What's asked

- **product-head:** scope it against #393's journeys. What a person does with one codespace and with twenty. How it relates to an agent's own container. What githost may and may not hold (no Claude credentials, ever). GitHub's Codespaces API, as coverage to aim at. Record what each part rests on that hasn't been checked, especially the terms, until a lawyer has read them.
- **design-head's team:** a beautiful design, built around reaching an environment (files, shell, in and out), not around an editor.
- **platform-lead and runner:** what it takes on Containers, and what's already there in githostd.

The owner has a second roadmap item coming, to be filed beside this one.
