# githost-program

**The program repository of [githost](https://github.com/c9r/githost):** the working state of the program of Claude agents that is building it, run by [agent-programs](https://github.com/c9r/agent-programs). It holds what the program uses to organize its work, its plans, status, findings and reviews, and never the host itself, which lives in [c9r/githost](https://github.com/c9r/githost) and is referred to here by commit SHA.

In agent-programs, every program has a repository like this one. Every agent in the program reads it, and the leads curate it: here, the program lead keeps `main`. It's meant to be how understanding moves up the program and decisions move down, alongside the messages agents send each other.

## What's here

- [`CHARTER.md`](CHARTER.md): what the program is for, the owner's constraints, and the calls reserved to the owner. Every agent loads it, through [`CLAUDE.md`](CLAUDE.md).
- [`PLAN.md`](PLAN.md): the program lead's plan: the architecture, where the line between Workers and Containers falls, the order of work, and the rules the workers follow.
- [`STATUS.md`](STATUS.md): where the program stands, kept by the lead.
- [`NOTES.md`](NOTES.md): what the owner measured about git in Rust on Cloudflare before the program began.
- [`ui-review/`](ui-review): the design agent's review of githost's UI, one folder per githost commit: every page and state in light and dark at desktop and phone widths, and a critique of each.
- [`plugins/`](plugins) and [`.claude-plugin/`](.claude-plugin): the agent-programs plugin every agent's session runs, shipped here so cloud agents load it from their clone.

## About this history

The history was rewritten for publication. Six commits the program lead made under the owner's machine identity carry the lead's name, and two passages, one in the charter and one in the plan, read as the owner later corrected them.
