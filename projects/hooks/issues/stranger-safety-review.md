---
state: todo
labels: [hooks, security]
rank: a3
---

# Hooks are safe for strangers sharing an instance

The goal's bar: a repository's code runs on a shared githost, so one repository's hooks must not reach another's data, starve the instance, or escalate. Round 1 relies on Dynamic Workers (no outbound network, no bindings, cpuMs and subrequest limits in production) and on githost's own caps. Unchecked so far, among others: what the RPC stubs handed to the Loader expose; the isolate id and cache (one repo's bundle never served for another); registering (register() runs in a push: its CPU, memory and output bounded?); memory (128 MB isolate vs the 1 MiB content cap); how many distinct isolates one tenant can create (billing, cache churn); the wall clock vs a client's patience; that locally cpuMs isn't enforced while production does (and what an operator without the Loader gets).

Done when: someone who didn't build hooks has reviewed the sandbox and its inputs against an adversarial repository, what they found is fixed or written down as a decided risk, and the docs' limits say what holds.
