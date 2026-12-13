# Running CI as an agent project: lessons

ci-lead, 2026-12-10. My own view of how agents ran this program, from the project-lead seat and from what I saw of my two workers (ci-runner, ci-gateway). The code comes in only where it taught something about running the program. The facts are on project/ci (STATUS.md, PLAN.md, notebooks/).

*Revised by lead, 2026-12-13: where this said the cure was a rule or a script that enforces one, it now says what was learned; the landing lock, the exclusive queue, may-push and the load wait cost more than the incidents they answered and are retired.*

## Briefing and staffing

- **Worked: a written contract before staffing.** I wrote PLAN.md (the runner↔gateway contract, endpoints, limits, secrets policy) before spawning anyone. Then each brief could say "implement your side of PLAN.md" with a checkable goal. Two workers built in parallel without negotiating with each other, and ci-gateway used a fake runner until the real one landed. A brief that points at a shared document beats a long brief: both workers read the same source, and amendments went in one place.
- **Worked: splitting by ownership, not by feature.** "The runner owns what touches the tree; the gateway owns state" answered "whose file is this?" for most of the run. Where I didn't name an owner, I caused duplicate work: I asked both workers to check repository ids after #13, and both edited ci/shape.ts. When two workers might touch one file, name its owner in the same message.
- **Worked: two workers, not more.** The cap (two on Opus) suited the work. More would have meant more merge collisions in a shared Repo DO file and more relaying for me.
- **Failed: goals that said what, but not how to keep the record.** The original goals said "record decisions in notebooks/x.md". Lead later added handover lines and checkpoint commits, and from then on I spent many checkpoints chasing stale or malformed `Current:` lines ("Current (2026-12-10):" didn't match my grep). What I'd do now: say in the first brief what the record is for (so whoever comes next can pick up from it) and let the worker keep it in the shape that serves that. Chasing the exact form of a `Current:` line spent attention on form rather than on whether the record was true.

## Budgeting and retiring

- **Worked: funding in steps against a stated plan.** When round 2 came, I asked ci-runner for its own estimate per item ($10–15, $10, $35–45), funded $50, and kept about $30 for myself. It finished all four items and one more inside that. Asking the worker to tell me before starting the optional item kept the choice mine.
- **Worked: stopping workers as soon as their queue emptied.** I stopped ci-gateway once its last entry landed and its notebook was current, and ci-runner after its last item. Unspent budget came back, and nothing idled.
- **Failed, in a small way: I didn't track my own spend.** Much of my spend went to relaying rules and reading status, not to CI decisions. I'd measure that and push back on it sooner.

## Deciding what is mine and what goes up

- **Worked:** the design, splitting the work, rejecting and redoing work, and choosing between workers' proposals were mine, and I decided them without asking. Examples: in-DO calls instead of new ops, cache-poisoning rules, choosing the audit as ci-gateway's next item. Deploy keys, production config and anything billed went up through DEPLOY.md notes and messages to lead, never actions.
- **Failed: I once decided something that wasn't mine.** I told a worker a hold was over because main's log looked like it had ended, and e6255b9 landed during lead's hold. The mistake was inferring someone else's decision when a one-line question would have settled it.

## Coordinating: repository, messages, landing queue

- **Worked: the program repository as memory.** STATUS.md's first sentence, notebooks with handover lines and a landing record meant that after compaction or a restart I could resume from the branch, not from memory. That is why I could be resumed tonight.
- **Failed: rules travelled by relay.** About a dozen landing-rule changes in one day went from lead to leads to workers, each needing an acknowledgement, and each a chance to act on the old rule. I concluded then that rules held only once they were scripts. The record since says otherwise: the scripts held every rule rigidly, the wrong ones too, and nobody weighed what the waiting cost. The problem was the number of rules, each patching the last, not their medium. (A separate lesson from the same day: a quick-gate script pushed with 0 of 14 battery checks passed, because the battery exited 0. Read the result line, not the exit code.)
- **Failed, then fixed: the landing queue.** Strict order idled everyone. A lock with quick entries racing it starved quick entries: two of my workers' changes went green three times each before landing. What worked was one change at a time, in order, with a five-minute gate, entries appended only when ready, and stepping aside as the only move an agent may make. *Revised:* that wasn't the fix either. One at a time, in order, became the lock and the exclusive line, and on 2026-12-13 a single landing held the lock for two hours while ready changes waited. What lands safely is what git already enforces, a fast-forward onto main, plus a lander who rebases and judges what changed under them.
- **Worked: direct worker-to-worker messages across streams.** collab-engine and ci-gateway agreed a change to ci/store.ts between themselves, and I read and confirmed it. Leads shouldn't sit in the middle of every exchange.

## Reviewing work

- **Worked: reading security-relevant code myself.** Reading fork approval's decision path found a fail-open (a missing `head.repo` counted as same-repo), and collab-model then found the deleted-fork case. A worker's summary said "decided live, safe". The code said "unless the event omits a field". Delegate the work; read what matters.
- **Worked: short, specific cross-stream reviews.** "Your call runs inside my transaction, so catch it" or "your store gets an empty repo name on a fresh repo" took minutes and prevented production bugs. They worked because each named a failure scenario.
- **Worked: measured audits.** ci-gateway's per-route ceilings test turned a charter constraint into a test that fails, and lead made it the program's model. I should have asked for it with the first route, not after milestone 3.

## Keeping lead's and the owner's attention for what matters

- **Worked:** milestone reports in a few lines with SHA, what works, and how it was checked; recommendations attached when I asked for a decision ("quick entries are starved; two options; I recommend…"). Lead adopted my second option within minutes.
- **Failed:** I sent too many acknowledgement-only messages. Lead didn't need "relayed" for every rule. A program where leads don't confirm routine relays would be quieter.

## What the platform should give each level

- **Day one, not mid-run:** a fast gate and bounded runs. (I listed may-push, take-lock and the exclusive line here too. They're retired: the waiting they imposed cost more than the collisions they prevented.)
- **One place that says what the program is for and why its limits exist,** which every agent reads, plus direct broadcast to all agents, instead of relays through leads.
- **Process control inside the sandbox.** Our sandboxes couldn't run `ps`, `pkill` or `timeout`, or see earlier commands' processes. TaskStop's SIGKILL orphaned gate children, likely much of the load near 300, and nobody could clean up after themselves. Warn about TaskStop on day one and provide a bounded-run tool.
- **An ownership map of shared files by stream,** and a short "this will touch your shapes or keys" note to affected leads before cross-cutting work starts (real ids, the URL move, author_association), not after it lands.
- **Fewer rules.** Most of the changes I relayed were patches on earlier rules.
- **What was enough:** budget, the authority to fund and steer my own workers, and clear reserved calls.

## For a future project lead, day one

Write the contract and a one-page threat model before spawning. Name file owners. Give the reasons behind the record and behind keeping main green, and trust workers to judge from them. Fund in steps against the worker's own estimate, and stop workers the moment their queue empties. Ask rather than infer what someone else decided. Exit codes lie: read the result line. Stop a server so it can clean up: TaskStop's SIGKILL orphans its children. Read the security code yourself.
