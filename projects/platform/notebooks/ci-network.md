# CI jobs and the network

plat-pack, 2026-12-15.

**Decided (platform-lead):** a job has the internet, as on GitHub. Only `gateway.internal`, the runner's own way to githost, is intercepted. The engine's Container stays closed. Letting a person hold a job to certain hosts, or none, comes after an ordinary workflow runs.

**Where it stands**
- The runner's way to githost (913a6edff) is live: CI runs on githost.ai, a push with three jobs finishing in about 10 s (sh-cfdeploy).
- The open network (ca8087ab6) is on githost's `main`, not yet deployed: internet on and `GITHOST_RUNNER_NETWORK=1` for the runner only, and the runner's secret derived per dispatch.

**Does a job's separate user protect anything in production? Yes, while bubblewrap starts.** Cloudflare's docs say that in a deployed Container on the `durable_object` scheduling policy, which we use, every process has root's capabilities whatever its user ([exec](https://developers.cloudflare.com/containers/api/durable-object-container/), [sandbox security](https://developers.cloudflare.com/sandbox/concepts/security/)). Inside a live job on 913a6edff, sh-cfdeploy found bubblewrap running, every capability set empty, and the runner's process out of sight. If bubblewrap stops starting, jobs fall back to the Container alone, where the warning may apply: check the log says "Sandbox: bubblewrap" after every image change.

**Still, treat any job as able to read all its repository's secrets** (plat-md, from reading the runner; no exploit was run). The runner is root and writes into directories the job owns, following links: the next step's script, `files/env`, `files/output`, restored caches, artifacts. A job that swaps one for a link can make root write or read where it picks. plat-md is closing the script and `files/`, and dropping capabilities, in the next image. One container per job with a narrow token is what removes the problem.

**To check live on ca8087ab6** (the closed network hid these: the job had none at all)
- `gateway.internal` resolves with the internet on, and refuses the API and another dispatch's path.
- The runner's own door on loopback refuses a job without the secret.
- The capabilities again, since bubblewrap now starts sharing the network.
- 169.254.169.254 and private addresses don't answer. An intercept can deny an address range for HTTP only, so if one answers, the fallback is to close the network and pass every HTTP and HTTPS call through our Worker. That breaks ssh, databases, and tools that don't trust Cloudflare's certificate.

**The network alone doesn't run an ordinary workflow.** The image has no Node, and only four actions are built in. plat-md has both.
