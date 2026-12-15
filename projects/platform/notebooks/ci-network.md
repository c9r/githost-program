# CI jobs and the network

plat-pack, 2026-12-15.

**Decided (platform-lead):** a job has the internet, as on GitHub. Only `gateway.internal`, the runner's own way to githost, is intercepted. The engine's Container stays closed. Letting a person hold a job to certain hosts, or none, comes after an ordinary workflow runs.

**Where it stands**
- The runner's way to githost (proposal 130) is on githost's `main`. Before it, nothing answered `gateway.internal`, which is why we think CI couldn't run on githost.ai. Not yet seen live.
- The open network is proposal/plat-pack/131: internet on and `GITHOST_RUNNER_NETWORK=1` for the runner only, and the runner's secret derived per dispatch. Not yet reviewed or run in a real Container.

**Open: does a job's separate user protect anything in production?** Cloudflare's docs say that in a deployed Container on the `durable_object` scheduling policy, which we use, every process has root's capabilities whatever its user, so file permissions don't stop it ([exec](https://developers.cloudflare.com/containers/api/durable-object-container/), [sandbox security](https://developers.cloudflare.com/sandbox/concepts/security/)).
- If that covers the users our runner switches to, any job can read the dispatch's token, and registering a run with it returns all the repository's secrets.
- The docs describe `exec()`. Our runner calls `setuid` itself, which on ordinary Linux drops the capabilities. So it has to be looked at live: `CapEff` in a job's `/proc/self/status`, and whether the job can read the runner's `/proc/<pid>/environ`.
- If it fails: the runner gives up the capabilities before each job (needs a new image), or each job gets a Container of its own and a token good for that job alone.

**Whatever that check finds, treat any job as able to read all its repository's secrets** (plat-md, from reading the runner; no exploit was run). The runner is root and writes into directories the job owns, following links: the next step's script, `files/env`, `files/output`, restored caches, artifacts. A job that swaps one for a link can make root write or read where it picks. plat-md is closing the script and `files/`, and dropping capabilities, in the next image. One container per job with a narrow token is what removes the problem.

**Also to check live**
- `gateway.internal` still resolves with the internet on. The docs say an intercepted name needn't be in public DNS.
- 169.254.169.254 and private addresses don't answer. An intercept can deny an address range for HTTP only, so if one answers, the fallback is to close the network and pass every HTTP and HTTPS call through our Worker. That breaks ssh, databases, and tools that don't trust Cloudflare's certificate.

**The network alone doesn't run an ordinary workflow.** The image has no Node, and only four actions are built in. plat-md has both.
