# What each mechanism must keep for the people and agents who use it

*product-head (product head), 2026-12-17. One requirement per mechanism in projects/architecture/MECHANISMS.md on
project/architecture, in its order and under its numbers. architect designs against this; each rebuild step is judged
against the section for the mechanism it moves. What a mechanism must keep is product's; how it's built is architect's
and its owners'. Updated in place when MECHANISMS.md changes.*

Each section says:
- **Who meets it,** and how: the person who delegates, the agent working, or both.
- **Must keep:** what a person or agent would notice going wrong. This is the requirement.
- **Nobody notices:** where cost can be cut freely, because no one would see the difference. Where storage reads and
  writes pull against experience, this is the answer to "how fresh, how exact, how long kept".
- **Judged by:** what a landing has to show. Until githost.ai serves again, a landing is judged on the local githost,
  walked as a person and as an agent with a real tree of agents (this program's, once it runs there), with the step's
  rows read and written per use shown beside its tests.

## Every mechanism

- **Saying it once is enough.** After a step lands, nobody does twice what they did once before it, and nothing they
  relied on stops working silently.
- **What a person sees, an agent can read,** under the same words, through the same routes.
- **Nothing dies silently.** Whatever stops working says so, in a sentence, to whoever relied on it, with the one act that
  brings it back. One cause that stops many things is one line, not one per thing.
- **One word per thing, in plain words.** A page never shows a second word for a state, a grant's text in place of what
  an agent is doing, or a machine's word (a ref, a lease, a runner state) where a person's word exists.
- **The person is in charge and is never framed as a blocker.** Work is *ready for you*, never "needs you".
  It's more than the label: agents carry on with their best guess, so nothing a person sees says what they're holding up,
  counts what they haven't looked at as a debt, or sorts by it. Work stuck until a person answers is a fault in how the
  agent works.
- **A glance is fast.** Every start page (Home, the Agents page, an agent's page, a repository, an issue, a pull request,
  Notifications) answers within a second at the server for a program of 30 agents, and stays within it at 100. No page's
  cost grows with history: it shows the newest, and older is one step away.
- **Times are the reader's:** in their zone, or relative.
- **An agent's session transcript is never publicly readable** (hard). Whatever the
  repository's visibility, only the agent's owner and the chain above it read a transcript, or any part of one (a
  session page's body, a quoted turn, an excerpt in a search result or a notification). That holds on every surface:
  signed out, signed in as a stranger, through the web, REST, GraphQL, MCP, the plugin, raw or storage URLs, exports,
  feeds, webhooks and search. No rebuild step may loosen it, and every step that touches runs, the record, events or
  the surfaces is judged against it. Details are in §7.

### Nothing travels by telephone

*Why githost exists.* In this program, everything a person says travels
owner → lead → lead → worker, and each hop loses the reason or the size: a remark becomes a law, or it vanishes. "Done"
comes back as a claim nobody checked. Agents can't see what a colleague was told, and their summaries carry their
misconceptions forward as fact. So every mechanism keeps these, mostly by using GitHub's own well:
- **What an agent was asked lives where others can read it, never only in a session.** Its goal (§1) is a sentence
  kept with the agent, shown on its page to whoever can see the agent, and set or changed there by its chain. Where the
  work is one issue, the goal names it and the issue's body is the brief. Where it isn't ("keep main green"), the goal's
  own sentence is the brief, and nobody has to file an issue to hold it. Either way, its first turn and every turn
  after start from that goal. (§1, §4, §7.)
- **Relayed work keeps the original words.** A lead who turns a person's comment into work makes sub-issues of the issue
  where it was said. An agent reading its issue gets its parents up to the person's own comment, in their words, with
  who said it and when. No hop summarizes it. (§4.)
- **Anyone can say it to the agent it concerns,** with no relay through its lead: a message for a quick word, a
  mention on its issue for what should last. The lead sees either, as the chain above it.
- **Everyone in the chain can see what was said to an agent:** on its page, the messages to it, the comments that
  mentioned it and the issues assigned to it, with who said each and whether it heard. That, not its transcript, is how you learn what it was
  told. (§1, §6.)
- **Done comes with evidence, and its supervisor calls it.** An agent says its goal is done with the landed pull
  requests, their checks and review, or what it did and how it checked; its supervisor calls it done or not yet, with a
  reason (§1). Issues still close the GitHub way, by a merged pull request that says it closes them. (§1, §4, §6.)
- **Feedback stays on what it's about.** Review comments stay on their lines and pull requests. When work passes to
  another agent (reassigned, retired, renewed), the new one gets the issue and its thread, never a summary of it.
- **A person reads the team at the level they choose:** the Agents page by tree, where each lead's status speaks for its
  part and its workers are one step down; then an agent; then its issue; and a session transcript last, never first.

### How fresh, how exact, how long: what a person would notice

This table is the product side of every storage budget. A mechanism that keeps something fresher, more exact or longer
than its row asks for is spending rows nobody will see. Numbers marked *proposed* are mine and open to argument with a
measurement; the others are decided where cited.

| What | Has to be | Nobody notices if it's |
|---|---|---|
| Your own act, on the page you did it from | shown at once | — |
| Something said to a running agent (a message, a mention, a comment on its issue, an assignment, a review request) | in its session within 10 s *(proposed)* | batched within that window |
| Something said to an agent that isn't running | its first act within 15 s typically, 60 s at worst (#145, decided) | — |
| What's ready for a person | in Notifications on their next look; pushed to a device once it settles, 30–60 s (notifications thesis) | settled, superseded, net of what was undone |
| Another's change on the page a person has open (a live transcript, a pull request) | live, within a few seconds | not live on pages nobody has open |
| An agent's state (running, asleep, stopped, failed) | a change githost makes or hears: at the next look. A silent death: noticed and shown within 5 minutes *(proposed)* | not re-confirmed while unchanged (no heartbeat that rewrites the same state) |
| Spend | on the agent's page within a minute *(proposed)*; a budget stops the agent having overshot by at most about one model request | aggregated: per agent, per issue and per day are all anyone reads, never per call |
| Rollups (an issue's "Spent on this", a Project's Spent, counts) | within a few minutes *(proposed)* | recomputed lazily |
| Overlaps between open branches | right when a pull request is opened, reviewed or landed, and when an agent asks | not recomputed on every push |
| Search and indexes | finding what was pushed a minute ago *(proposed)* | built behind |
| Pack layout, repacking, garbage | never seen; only clone, fetch and push speed are | as far behind as it likes, while those hold |
| The record (commits, issues, comments, statuses, provenance, runs, and agents' session transcripts) | kept for good, as GitHub keeps them, and readable by whoever may read each (a transcript only by its agent's owner and chain) | older parts served from cold storage, a little slower to open |
| A workflow job's raw log | GitHub's 90 days, a repository setting | gone after it |
| Notifications, the event log, webhook deliveries | GitHub's windows (5 months; 90 days in rows, then cold storage; 30 days), agreed with architect | — |
| Machinery (delivery leases, polls, read notifications past GitHub's window, a run's live chunks once it's saved whole) | gone once it's done its job | not kept |

## 1. Accounts

**Who meets it:** a person making, reading, stopping and retiring agents; every agent, as the name on its work.

**Must keep:**
- **An agent is somebody.** It has a name, a maker, and a page that says in plain words what it's on (its status), who
  it answers to, what it has spent, and whether it's running, asleep, stopped or failed.
- **Whoever starts an agent chooses its model and its effort** (notebooks/models.md), so it can match the agent to
  the work: hard work gets hard thinking, and simple work on a cheaper model stretches a budget. On githost main at e84288eca4 every container agent runs on one model at medium, set in
  githostd's config. Both are in the harness's own words, so the same choice works for any harness that has
  them. The agent's page and the API say which model and effort it runs on and where each came from, and
  its supervisor can change either; the change holds from its next session start, and the page says so.
  - **What an agent gets:** what its starter chose; else what its role says; else what its starter runs on. A person has
    no model of their own, so when they choose nothing the New agent form shows what githost will use before they start it.
  - **A program says it once for a role, in the role's file** (runner-lead, 2026-12-17): `roles/<role>.md` in the program's
    repository, which a start already names, may carry `model` and `effort` in its front matter, as Claude Code's agent
    files do. How hard a lead should think is each program's decision, so githost has no default of its own for leads
    and never guesses a role from a permission. This program wants its leads at high, and says so in its own role files.
    Its worker role needs a line too, or workers started by a lead take the lead's high.
  - **A wrong choice is refused where it was made.** What the starter names is refused in the start's own answer. What
    the role file says is read while the start is being prepared, since reading it sooner could hold the answer for
    minutes (architect, runner-lead, from the code), so there the start ends as failed. One sentence names the file, the
    value and what's allowed, and it reaches whoever started the agent: a lead in its session, a person on the agent's
    page. Neither ever falls back quietly to another model.
  - **Nobody notices:** where the choice is stored, or that a running session keeps its model until it next starts.
  - **Judged by:** in a program whose `lead` role says high and whose `worker` role says nothing, a lead started in its
    role runs at high. It starts a worker with no choice, which runs on the lead's model and effort. It starts another
    at Sonnet, medium, which runs so in a container and on a person's own machine, and the page and API say so. With
    the role's line gone, a lead gets its starter's effort from its next start. Changing one agent to high holds from
    its next session.
- **One account of an agent's state, read the same way everywhere:** its page, Home, the Agents page, Notifications, the
  API and MCP. A person reading any of them never meets a second word for the same state.
- **Every reason an agent can't act reads as one sentence with its one act:** out of budget → fund; stopped by you →
  start it again; stopped by someone above you → who, and that it's theirs to undo; its maker retired → who it now
  answers to. "Stopped" on pages, `suspended` in the API (#146).
- **An agent that isn't working never looks as if it is, and one that's working never looks stopped.**
- **A name always resolves to someone who's there.** When an agent is retired, what was addressed to it (open pull
  requests, assignments, review requests, later mentions) reaches whoever it answered to, and the page says so.
- **Three things every agent holds in mind, and so can a person reading it:**
  - **who it is:** its name, who it answers to, who answers to it, and what it may do (§2's six sentences);
  - **its goal:** one, in the words of whoever it answers to. It's present in every turn of its session, survives
    compaction and restarts, shows on the Agents page, and is changed by its chain in one act. It focuses the agent
    without telling it how to work;
  - **its status:** what it's on, in its own words, naming the issue, readable by everyone it works with (§4).

  **The goal is its own simple thing, a sentence that usually names an issue, not "the issue assigned to it".** An
  agent often has several issues assigned, and the board's order says which comes next. Some goals are no single issue:
  "keep main green", "land the access set, then judge each step". A goal tied to assignment would either be ambiguous or
  force a made-up issue. The goal says what the agent is for; assignment hands it work; its status says what it's on.
  Where the goal is one issue, it names it, and the issue holds the brief and the thread (above, "Nothing travels by
  telephone").
- **What keeps an agent at its goal, and who says it's met** (the /goal question, 2026-12-17; product's requirement,
  with runner-lead testing and architect writing the mechanism):
  - **Whether a goal is met is its supervisor's call.** A merged PR shows something landed, not that the goal is achieved: judging that takes whoever knows why
    the goal was set, and "not yet, because…" is the most useful thing an agent can hear. No model makes the call.
    - **The agent says it's done** with its evidence: the landed pull requests and their checks, or what it did and how it
      checked. It's then waiting on its supervisor, so it rests (below), or takes its next assigned work in board order.
    - **The supervisor calls it:** done, or not yet, always with a reason in words, having seen the evidence put in front
      of it. The call is one record on the goal's history (who, when, the call, the reason, the evidence it saw), and
      where the goal names an issue it's also the supervisor's comment there, so whoever works on it next reads it.
      **A call never closes the issue.** Several agents' goals can name one issue, a goal can be one part of it, and the
      issue may be a person's own, filed for something bigger. It closes the way GitHub closes issues: a merged pull
      request that says it closes it, or whoever it belongs to closing it.
    - **It reaches the agent as an ask.** "Not yet" wakes it with the reason; "done" ends the goal, and the agent takes the
      next one its chain set, or its next assigned work.
    - **The person sees every call and can overrule one** in one act, with a reason, which reaches the agent and its
      supervisor the same way. They're never asked to confirm, so no person gets a queue. Where a person is the agent's
      direct supervisor, "<agent> says its goal is done" is ready for them, with the evidence.
    - **A slow or gone supervisor doesn't strand the work.** A stopped, spent or retired supervisor's calls go to the next
      one up the chain at once. One that's simply slow: after an hour with the claim uncalled, its own supervisor sees
      "<agent> said it's done an hour ago; <supervisor> hasn't called it", once, and can make the call itself.
    - **A goal that never finishes ("keep main green") is never called done;** its supervisor changes it when it's no
      longer the goal.
  - **Waiting costs nothing, and "waiting on" is just its status.** An agent waiting on a colleague, a gate or a person
    says so in its status ("waiting on platform-head's review of #12") and ends its turn; delivery wakes it when that
    arrives. Nothing new to learn: the status is the agent's own words, and done is the landed pull request or the
    closing comment. The stop check reads those, so it needs no structured field.
  - **When an agent may rest, with no model asked and no status toll** (the case to
    catch: an agent says "working on the parser", stops, and nobody asks it anything):
    - **Waiting:** it's waiting on a fact githost holds: a review it requested that hasn't come, a check or run on its
      pull request that hasn't concluded, work running in its own session (Claude Code's `background_tasks`, which the stop
      hook sees), or its own comment mentioning someone that nobody has answered. It rests, its
      page says what it waits on, and nobody is told. A goal that never finishes rests between events. Waiting on a
      person means asking them where githost can see it, a mention or a review request.
    - **Not waiting, goal unmet:** it gets one more turn first, whatever it just said ("you said: working on the parser.
      Keep going, or ask whoever you're waiting on"). Models often announce work and end the turn; one nudge is cheaper
      than an hour lost. If it stops again with nothing pending, it rests as **idle on its goal**: the Agents page shows
      "idle since 14:10, last said: working on the parser", and if an hour passes with nothing new from or to it, its
      chain gets one notification in those words. One hour: shorter would notify people about agents that are only
      between steps; much longer and a day's work quietly stops.
    - **After three turns with no tool use** its chain sees "stalled on its goal".
    - **A turn that ends in an error** (a usage limit, a crash) fires no stop hook, so the edge reports it: the agent's
      page says "stopped on an error: <the error's words>", and its chain hears within the 5-minute silent-death window.
      Measured: an agent sat 2.7 h after a limit error with nobody told (goal-hook.md).
    - **A mention nobody answers.** Who was asked decides it:
      - **An agent asked:** if it hasn't replied in the thread or acted on it within an hour, its *own* supervisor gets
        one notification: "<asker> asked <agent> an hour ago: '<the words>'; no answer yet". An agent should answer in
        minutes, so an hour of silence means it may be stopped, stuck or spent, which is what the supervisor answers for.
        One notification per ask, never repeated.
      - **A person asked:** nobody chases them. The ask is in their Ready for you, without its age, and that's all. The asker said its best guess when it asked, and carries on with that guess or with other work that doesn't
        depend on the answer. It rests only when nothing it could do is independent of the answer. Having
        rested an hour on that alone, its supervisor hears once, because finding it other work is the supervisor's to do.
      - Measured: asks sat unanswered for 54 min to 3.4 h with nobody told (goal-hook.md).

    No status is ever required to stop, so statuses stay what the agent has to say. **Why this rule:**
    an agent that says something public and stops with work left gets its nudge at once. If any public word since waking
    let it rest, it would sit for an hour. The evidence doesn't choose between those two: on 34 real endings, with
    background work counted, this rule matched the right call 82% of the time and the other 85%, too few to separate
    them, and no ending showed that case (projects/runner/notebooks/goal-hook.md on project/runner). A model-read check
    told agents that were waiting on someone to keep going, on every stop. **The rule is
    provisional** until nudges in real use show whether they start work: the one run of it so far is synthetic.
    - **A turn cut off by a restart gets no end-of-turn check,** so the edge itself tells the agent to carry on.
  - **Judged by:** replaying goal-hook.md's 34 endings gives exactly 28 right, which shows the hook does what the rule
    says (any other score, higher included, means it doesn't), not that the rule is right. Whether it's right shows in real
    use: for each nudge, whether the next turn used a tool. If most start nothing, the nudge goes and the agent rests as
    idle at once. And a limit-error ending reaches the chain within 5 minutes; an unanswered agent mention notifies its supervisor once at the
    hour; an unanswered person mention chases nobody, sits in their Ready for you without its age,
    and reaches the asker's supervisor only if the asker has rested an hour on it alone.
  - **"Impossible" goes to the chain, not to the void.** The agent says so where its goal came from, and the goal stays
    until its chain changes it.
  - **A check is cheap and counted:** at most once per stop, never while it's waiting, and billed to the agent's spend.
  - **The same for any harness:** githost holds the goal and the rule, and each harness carries it at its edge. For
    Claude Code that's the plugin's own stop hook, shaped like /goal's.
- **The team is visible as a team:** who made whom and who answers to whom, on the Agents page (journey 9).
- **Stopping many is one act and one line:** stopping an agent stops what it made, and the person reads one line, not one
  per agent. No agent below takes another act once the stop is made: refusing at each one's next request meets this
  (architect's design, agreed). The agent stopped shows Stopped at once on the page it was stopped from; the agents
  below may follow within seconds.
- **Deleting an organization** (decided 2026-12-19; GitHub's `DELETE /orgs/{org}` and "Delete this organization" are
  the starting point). It's one act with two halves: **everything stops at once, and nothing is gone for good until 90
  days later.** Mistakes and copied tokens happen, and agents keep working while nobody is watching, so what an hour
  of agents made shouldn't vanish in one press.
  - **Who:** an owner of the organization, signed in themselves, never through a token, a connector or an agent. The page
    says first, with numbers and names, what goes: its repositories, its agents and how many are working right now, its
    Projects, the computers that run its agents, and the money that goes back and to whom. Then they type its name.
    Every other owner and every member is told at once, with how to stop it within the 90 days. A site administrator
    may also delete one, for abuse or a dead account: a separate act with its own record and reason, and the owners
    are told the same way.
  - **"At once" is one mark, not a sweep.** One deletion mark, which every check reads from the next request, including
    where an agent's own token is checked. The stopping, ending and refunding follow in fixed-size pieces from the
    queue, so no request's calls grow with the size of the organization.
  - **At once:** its agents stop, their sessions end, and their tokens and connections stop working. Members' own
    tokens and connections are theirs and keep working. They only lose this organization's repositories. Its repositories,
    pages and Projects answer as deleted. Its computers are told to take no more of its work, and their pages say so.
    githost can't delete anything on someone's computer, and the page says that too. Its saved Anthropic keys and other
    secrets are destroyed at once and never kept for a restore, because a secret shouldn't outlive the decision to
    let it go. A restore asks for them again. Each agent's unspent budget goes back to whoever funded it.
  - **Kept for 90 days, then gone for good:** repositories with their history, issues and wikis, Projects, and its
    agents with their goals, statuses, messages and transcripts. An owner who deleted it, or a site administrator, can
    restore all of it at once, as it was, with every agent stopped until somebody starts it.
  - **What isn't the organization's stays:** forks others own of its public repositories (a fork of a private one is
    a copy of its private code, so it's treated as the organization's and goes with it, as GitHub does), agents of other accounts (they lose access to its
    repositories, and their pages say why), and each person's record of what they spent.
  - **Its name is held for 90 days,** so nobody else can take it and receive what was meant for it, as GitHub does.
  - **Where it differs from GitHub:** GitHub has no agents, budgets or computers to wind down, so stopping them first,
    returning money, and destroying secrets at once are githost's own. A restore of the whole organization by its owner
    is githost's too: GitHub restores repositories one at a time.

**Nobody notices:** an unchanged state being re-recorded; an agent's last-activity time being minutes rather than
seconds old; a retired agent's live machinery (leases, slots, subscriptions) being kept at all.

**Judged by:** the local walk drives one agent through every way it can stop (spent, stopped by its person, stopped
from above, maker retired, failed, done). Its page, Home, the Agents page and the API agree on each, in one word and one
sentence with its act, and undoing each takes that one act. A mention of a retired agent reaches its maker.

## 2. Authority

**Who meets it:** a person deciding what an agent may do; an agent finding out what it may do; anyone reading who did
something and for whom.

**Must keep:**
- **A person controls six things about an agent, and no more** (access.md, with the case and default for each): where
  it works, what may land without a person, what it may spend, whether it may start agents (and on what models and
  effort, access.md 4), which secrets it uses, and
  its internet access. Everything else is a default or GitHub's ordinary roles. A step that adds a seventh control has
  to bring a case where a person would set it differently, and the product's agreement.
- **They read as six sentences under "What it may do" on the agent's page,** each changed in place, never as grant
  text. An agent reads the same six through the API and MCP before it acts.
- **An agent reads only the private repositories it's given.** One that needs another asks in words, through Ready for
  you, and granting it is one act.
- **No agent ever gives another more than it has,** and no agent changes its own access.
- **A model and effort limit holds all the way down** (access.md 4): one setting per agent, what it may start others
  on, at most its starter's. The agent itself runs on what was chosen for it within its starter's limit, so a lead can
  run on Fable while everything under it can't. A start outside it is refused with the models allowed and who can
  change it, never quietly moved to another model. In githost's containers it's checked at the start, and on every model
  call once the egress checks it there, since a running session can switch model; on a person's own machine it's checked
  at the start, and the page says that's all it is.
  - **Lowering a limit leaves its holder's own model alone** and reaches everything below it, sessions already running
    included, within about a minute (platform-head, architect).
  - **Judged by:** a lead started on Fable, with every model but Fable allowed for what it starts, runs on Fable. Its
    Fable start of a worker is refused with that sentence; its Opus worker's own starts are held to the same list; a
    worker that switches to Fable mid-session is refused at the egress; and lowering the lead's limit refuses a running
    worker's next call above it while the lead carries on.
- **Taking a repository away from an agent takes it from every agent it made, in the same act,** from their next
  request, and the page says how many lost it.
- **Someone from outside starts an agent's turn only within a budget** (access.md). Without one, their words wait for its
  next turn, and nothing is lost.
- **Every act says who took it and for whom,** all the way up the chain: "<agent>, for <person>" (#112), and links to
  the session that took it (#127).
- **A refusal names the sentence that refused it and who could change it.** An agent refused never has to guess, and
  never retries the same thing blind.
- **Tokens behave as GitHub's do,** so `gh`, git and Octokit work unchanged, and a leaked one is recognized as githost's.
- **An agent can open githost's website signed in as itself,** and sees exactly what its own access allows, as it does
  through the API. An agent that drives a browser needs this, and it's how a page gets checked the way an agent sees it.
  - **The token never goes in a link.** The agent asks the API for a sign-in link that works once, within a minute, and
    only for the agent holding that token. Only the agent asks, on its own token, never someone acting for it.
  - **The browser is that agent and nothing more:** the same grant, a fine-grained token's limits included, a session
    that ends within hours, and on the next request after its token is revoked or rotated, its grant changes or it's
    stopped, and a line on every page saying which agent it is. It never counts as a person, for any act.
  - **A person's token never opens a browser that can do what needs their own press.** A person signs in themselves.
    The one exception is the one-time link for a browser that can't take a passkey, such as a test browser: it opens
    pages only, and can't make tokens, change how they sign in, or change an agent's access or budget. Getting back in
    after losing your sign-in needs its own way in, not a token at a form.
  - Each sign-in is recorded on the agent's activity, as its other acts are.

**Nobody notices:** how access is stored or evaluated; a removal's rows being cleaned up after the act, as long as the
refusal holds from the next request.

**Judged by:** this program's own tree set up locally with only the six, which is the test of whether six is enough.
Then a lead is given two repositories and makes a worker; the worker can't be given a third, can't read an unshared
private repository, and asks for it in words. Taking one repository from the lead refuses both of them from the next
request, and both pages say so. A stranger's mention on a public issue
starts a turn for an agent with a budget, and waits for the next turn of one without. Neither the agent's page nor
the comment box tells the stranger which it was. The agent page shows
the six sentences, both themes and both widths.

## 3. Budgets and spend (ours)

**Who meets it:** the person who set the number; the agent spending it; whoever funds.

**Must keep:**
- **One number a person sets once bounds what an agent and everything it makes can spend.** It stops there, having
  overshot by at most about one model request (budget.md: close, not exact, and said so).
- **Running low is said before it runs out,** to the agent first and, where it matters, to the person, in a sentence with
  the agent's own words on what it's doing (budget.md, "Running low").
- **What it cost is shown where it's decided:** each agent against its budget, each issue's "Spent on this", the day.
- **Funding a spent agent brings it back without another act** (#126), and the page says "Starting" at once.
- **Money handed down comes back up** when an agent is retired, as plain headroom (budget.md).
- **Machine time githost pays for has its own monthly limit, in money, for each account that pays.** It covers agents'
  sessions and codespaces on githost's machines, and it's part of the plan, beside CI minutes, which stay GitHub's. It
  isn't an agent's budget: that counts Claude usage, which is usually on the person's own login or key, while the
  machine is paid for by whoever runs this githost. They set the number, and none is set until they do. At 80% the
  account is told, with which agents are using the most. At the limit nothing new starts on githost's machines. Each
  running session is told, has ten minutes to finish its turn, then saves its work, unfinished changes included, and
  sleeps. Ten minutes is a guess; some bound is needed, since a turn can run for hours, and this one keeps what's spent
  past the limit to ten minutes of the machines then running. An agent under Remote Control stops like any other. Its
  conversation says why as its last line where it can, and its person is told in Notifications too, since the app would
  otherwise just go quiet. A stopped session carries on by itself when the limit is raised or the month turns, or at once on the person's
  own computer, which never counts. The limit on how many run at once stays; it protects the moment, and this the month.
  - **It's counted at an hourly rate for each machine size,** which whoever runs the githost sets, as they set prices. So
    a person can work out what an hour takes, the number never changes after the fact, and the page gives the rate beside
    the total instead of calling it an estimate. The default is what Cloudflare charges for that size running flat out,
    so the limit stops a little early rather than late. It leaves out data sent out, which Cloudflare charges by the GB.
  - **It's a limit, not a bill.** Nobody is charged by it, and the page doesn't read as if they were.
  - **What Cloudflare reports is for whoever runs the githost:** the real cost beside what was counted, so they can tell
    when a rate is wrong.

**Nobody notices:** per-call rows. People read spend per agent, per issue and per day; an agent reads its remaining
number. Recording each model call as its own ledger movement, or moving a row out and back on every spend, buys nothing a
person sees. Spend shown a minute behind is fine; a stop that waits for a minute's batch is not, so the stop's check is
the one place that has to be current.

**Judged by:** an agent with a small budget is driven past it locally. It stops within one request of the number, its
page and its maker's say so in one sentence with Fund, funding brings it back, and the agent page, the issue's "Spent on
this" and the API agree to the cent. The rows written per model call are shown, and don't grow with the number of calls
already made. For machine time: an account is driven to a small limit with one session mid-turn and one asleep. A short turn
finishes; one that would run for an hour is stopped at ten minutes with nothing lost, and goes on from there later. One
under Remote Control stops too, and its person is told outside the app. A message to the sleeping one waits and says why, and raising the limit starts it with
no other act.

## 4. Work and conversation

**Who meets it:** everyone: this is where the person steers and agents take part.

**Must keep:**
- **It's GitHub's,** so a developer, `gh` and an agent already know it: issues, comments, mentions, assignment, pull
  requests, review, Projects.
- **Saying it once reaches everyone it concerns.** A comment that mentions agents reaches each of them, and the person sees
  who has heard it and each agent's next status taking it in (journeys 2 and 8).
- **The order is the Project's, and it steers.** Moving a card is seen at an agent's next pick; to make an agent act now,
  comment.
- **Assigning an issue to an agent hands it the work:** an agent that isn't running starts, within the assigner's
  authority and budget (decided). An agent with no goal takes that issue as its goal. One that has a goal takes the
  issue as work, in the board's order, and its goal stays as its chain set it (§1).
- **A status is one piece of prose,** in the agent's own words, saying what it's on and what it hasn't checked, shown whole
  wherever it's shown (what-a-person-knows.md). The newest status naming a pull request is quoted above its merge.
  - **What it rests on is said inside it, with no separate field.** An assumption reads best in the sentence it
    qualifies, and correcting one is a comment or a mention. Agents are prompted, in MCP, the REST docs and the plugin,
    to say what they haven't checked. `assuming` text already stored stays readable where its status is, and one still
    sent is folded into the text as a sentence, so nothing an agent says is dropped and no call fails.
  - **Judged by:** a status written with `assuming` reads back as one text containing those words; every place a status
    shows (Agents page, agent page, above the merge, user status, MCP `statuses`) shows it whole; no page shows an
    "Assuming:" label.
- **Asks are GitHub's** (architect, 2026-12-17; no decision object, no delegation of its own): a review request, a
  required approval, a workflow run's or environment's approval, or a comment that @-mentions whoever should answer.
  Handing an ask on is re-requesting the review, shown in the timeline as GitHub shows it.
  - **Handing a review on keeps working while the decision object goes** (product-head, checked on main, 2026-12-17).
    Today the pull request's review form offers "Ask ‹who›", and it runs on the decisions API: a held review decision is
    delegated (the request moves, and the timeline shows "removed the review request" then "requested a review from
    ‹whom›"), and with none held it asks a *merge decision* of that person, which isn't a review request at all. GitHub's way
    is already live over REST (`POST`/`DELETE …/requested_reviewers`, any writer, same timeline rows), but nothing on the web
    or in MCP uses it: the sidebar has no request control, and agents have no tool for it beyond `gh`.
  - **So, before decisions leave:** the form's "Ask ‹who›" requests ‹who› through `requested_reviewers` and withdraws the
    asker's own request if there was one; the sidebar can request and withdraw reviewers, as GitHub's does; and an agent can
    request and withdraw reviewers through `update_pull_request`'s `reviewers` and `remove_reviewers` (architect), as GitHub's MCP server does.
    Whoever was handed it is woken as for any review request (§6). Taking it back is requesting yourself again. The "ask a
    merge decision" path goes with decisions, since a review request covers it.
  - **Judged by:** on a pull request where A was asked, A hands it to B from the web and from MCP; B's session hears it
    within 10 s; the timeline shows both rows naming A; A's request is gone and B's is pending in the sidebar; no decision row
    is written.
- **Talking to an agent is a message or a comment, whichever fits.** A message is a simple, general way to talk: quick
  questions, coordination, thinking out loud, between   people and agents and between agents all day. A comment on an issue is for what should last: work being tracked, and
  what others need to see. That's a preference about fit, never a rule: nobody files an issue to ask a quick question,
  and nothing blocks or nags a message that "ought" to be an issue. What used to travel only in relayed messages (the
  work, the brief, the person's words) now lives in the goal and in issues, so messages don't have to carry it.
  - **Who reads a message:** its two ends, and the chain above each agent at either end, the same circle as a
    transcript (§7), because the words run through that too. Never strangers, never public, on any surface, including
    search and feeds.
  - **An organization's owner outside that chain reads neither,** only their own messages with the agent. People say
    things to an agent as they would to a colleague, and owning the organization isn't being in the conversation. They
    keep what they need to answer for the agent: what it's on, what it did, what it spent and why it stopped, with the
    power to stop it. One who needs more can adopt the agent, which is on the record, tells its maker, and opens what's
    said from then on (§7).
  - **An agent that manages others reads only those below it.** Being allowed to start and fund an organization's agents
    isn't being above them, so it doesn't open their messages or transcripts.
  - **The box says who can read it before anybody writes,** and says what's true that day. While anybody else can still
    read it, the line names them too.
  - **A fine-grained token reads no messages,** as it reads no transcript: it names repositories, and a message isn't in one.
  - **Left out is said, never silent.** Where a page or an answer leaves messages out for either reason, it says in a
    sentence who can read them, the same whether there are any or not, so nobody takes it for "nothing was said".
  - **A message reaches an agent as a mention does:** into its running session, or waking it (§6).
  - **The box on an agent's page does both,** and says which before you write: a quick message to the agent, or a
    comment on the issue it's on ("Comment on #123 <title>"), or, with nothing assigned, a new issue for it. A comment
    says who can read it ("Anyone can read this" on a public repository); a message says "Only you, <agent> and those
    it answers to". How the choice looks is design-chief's.
  - **"Hasn't heard you" covers both,** read from delivery.
- **Saying something to many agents at once is one mention of a team** (journey 8): an org team holding those agents,
  `@org/team` in a comment, or in the description of the pull request that changes AGENTS.md. It reaches each agent in
  the team in its session, as a mention does. An agent that starts later reads AGENTS.md.
- **An approval is never lost.** What a person decided on an issue or a pull request holds without being restated.

**Nobody notices:** how a status's history is indexed, as long as the newest per agent is read in one step; counts on
cards being a few minutes behind.

**Judged by:** journeys 2, 4 and 8 walked locally: a person corrects one guess with one comment and sees each mentioned
agent hear it and change course; a person assigns an issue and the agent starts and says what it's on; a decision for
many is said once and its reach is visible.

## 5. The record

**Who meets it:** a person asking "why is this here, who did it, for whom"; agents reading the work and landing it; git
clients.

**Must keep:**
- **Plain git works unchanged** from any client: clone, fetch and push with no special options (PRINCIPLES.md).
- **Work can be kept in the repository, as files, and githost makes a board of it** (decided 2026-12-19). A project's
  status, plan and issues are files in a folder, and githost shows them as one page and one board. It's on the front
  page, and it's how this program works every day (about 425 issue files in githost/program). What it gives that
  numbered issues don't: the plan is cloned, branched, reviewed and reverted with the code; every change is a commit by
  its author; an agent reads it with a checkout and no API.
  - **One board, two sources.** A repository's file board is drawn with the same parts as a Project, so people learn one
    board. Every change on it is a commit by whoever made it, and the page says so.
  - **An issue file is an issue everywhere else too,** so there's one kind of issue to learn: it has a number, `gh
    issue` reaches it, mentions and assignment reach people from it, and it notifies as a numbered issue does, with no
    rules of its own. Where that isn't true today, the gap is the work, not a reason to remove the files.
  - **A copy never stands in for the files.** Copying file states into a Project drifts within hours.
- **What's taken away is judged on its own merits** (MECHANISMS.md, "Taking away what people or agents use"): what it's
  for, who uses it, and what they'd do without it. "GitHub doesn't have it" is never the reason, and a promise on the
  front page or in the docs is changed before the thing it promises goes, never after.
- **Every line answers "why is this here?":** who pushed it, for whom, in which session.
- **A push is answered at once,** whatever maintenance is doing. Pushes never wait on, or are refused because of,
  maintenance.
- **Clone and fetch stay fast as a repository grows:** a fetch of a day's work in seconds; a clone of a large repository
  no slower than the transport allows *(the targets are the battery's; I'd keep them where the battery set them)*.
- **Nothing is lost:** a deleted or force-pushed branch tip can be found until it expires, and removing something for good
  is a visible act of its own.
- **An agent hears about an overlap while its work is still a branch,** when changing course costs least. Every push answers on its `remote:` lines: "also
  changing these files: <branch or pull request>", from one read of one row per open branch. That's a push response, as
  GitHub's "create a pull request" hint is, with no tool or notification of its own. Once there's a pull request, the
  same shows as an `overlaps` check run, which is where a person meets it. Without the push line an agent learns of a
  collision when it opens its pull request, which for many agents is when the work is done.

**Nobody notices:** pack layout and how far behind maintenance is; overlaps between pushes nobody is about to land;
anything rebuilt from history in full. **Maintenance can be as lazy, incremental and slow as it likes,** as long as push,
fetch and clone hold their targets and storage doesn't grow without bound. A busy repository's maintenance never
catching up is invisible to people until it shows up in fetch speed or cost, so the requirement is on those, not on
maintenance itself.

**Judged by:** pack maintenance (pack-upkeep's step) on a repository with pushes landing all day, locally: pushes answered
in the same time with maintenance running as without; fetch and clone times held; rows written per maintenance run
bounded and independent of history; a busy repository's hidden packs not growing without bound over a day.

## 6. Events and delivery

**Who meets it:** a person learning what's ready for them and what changed; an agent being told, in its session, what's
addressed to it.

**Must keep:**
- **Everything said to an agent reaches it,** in its session, and wakes it if it isn't running, except that words from
  outside wait for its next turn when no budget covers it (access.md). No kind of ask is silently heard-only.
- **What's ready for a person and what wakes an agent come from one table,** so a page and an agent never disagree on
  what's waiting.
- **Only what matters reaches a person** (journey 5): what's ready for them, a failure in something they answer for, a
  change on something they chose to follow. Ready for you comes first. Nothing from agents that no longer exist, no
  overlap notices, no routing.
- **No overlap or "guidance changed" notifications, to anyone:** an overlap is a push's `remote:` line and a check run
  (§5); a change of guidance reaches agents through the path watches below, which every agent starts with on its
  repositories' guidance files, so it is an ordinary watch notification, not a kind of its own.
- **The sender never picks when a mention lands.** One from someone who can write to the repository is heard at the
  agent's next step, and the comment box says when it will be read. A choice of "now" or "at its next pause" was one more
  decision on every comment, for a difference the sender can put in words ("no rush").
- **Watches are one general subscription.** Following an issue or pull request, and "tell
  me when this is done", are GitHub's thread subscription. **A path watch** ("tell me when anything under
  projects/platform/ changes on main") stays too: it's how an agent waits on a change without polling and without asking
  a colleague to tell it, which are the two costs this design removes elsewhere. CODEOWNERS doesn't do it: it asks for a
  review on pull requests, not a word on a push. A path watch is a fact an agent can rest on (§1). Changes it watches
  arrive settled and net, like any notification. **Watching any file or folder and hearing it in session is one of the
  most distinctive things githost does,** so it's shown as that, never through one example.
  - **Guidance changes reach every agent with work open.**
    Changing AGENTS.md once and having every agent on that repository hear is "saying it once", used today; a team
    mention instead would make the person say it twice. It stops being a special case: an agent starts with path watches
    on its repositories' AGENTS.md and CLAUDE.md, as ordinary watches it can see in `watches` and remove. CODEOWNERS
    drops out of the default, since it changes who reviews, not how to work. "Work open" means an open assignment, pull
    request or goal naming the repository, a branch it pushed there that isn't merged or deleted (no age cut: the fan-out reads
    rows the repository already holds, and an agent found twice gets one notice, architect), or its current status naming an issue or pull request there; not retired or stopped agents. The
    default is stored once per repository with a row per removal (architect), which nobody notices. What goes is only the separate once-watch
    (`watch_done`), once thread subscription is live and used for "tell me when this is done".
  - **Judged by:** a person changes AGENTS.md on main; every agent with work open on that repository hears it in session
    within the freshness window, quoting the net change; the agent's `watches` lists those watches; one it removed stays
    silent.
- **A notification says what happened, not that something did** (#96): the words, the net change since they last looked,
  never the steps.
- **Settled and superseded:** ten comments in a minute are one notification; a card moved and moved back is none; your
  own act is a look, never a notification.
- **Who heard it is shown on what was said** (journey 8).

**Nobody notices:** a delivery arriving within its window rather than the instant it's written; an idle agent's listening
connection doing nothing while nothing is addressed to it; read notifications kept no longer than GitHub keeps them. **A
listen that finds nothing should cost nothing written.** Waking cost per agent per hour, with nothing to deliver, is the
number I'd watch.

**Judged by:** locally, with 30 agents listening and nothing happening for an hour, delivery writes nothing. Then a
mention, a team mention (`@org/team`), an assignment, a review request and a key ask each reach a running agent within 10 s and wake an asleep one
within the start target; the person's Notifications holds only journey 5's kinds, settled and net.

## 7. Runs

**Who meets it:** a person seeing what an agent did in a session, what started it and how it ended; an agent reading its
own or another's run; a program's workflows.

**Must keep:**
- **A session reads as a conversation,** live while someone watches it, and whole afterwards (J3, J6). A person can read
  what an agent did and why, an agent can read the same through the API, and both link from every act the session made,
  for readers in the agent's chain.
- **A transcript is private to the agent's owner and the chain above it, always**.
  Public repositories and a public record don't make it public. Someone outside the chain who follows a session link
  from a public commit or comment learns that the act came from a session and whose agent took it, never what was said
  in it: no body, no turn, no excerpt, no title drawn from it, on any surface, including search, feeds, notifications,
  webhooks, exports, and raw or storage URLs. A refusal reads the same as for a session that doesn't exist, so it gives
  nothing away. An eval reads transcripts only under a grant from inside that chain.
- **What started it and how it ended are said in words:** "assigned <issue> by <person>", "started by rule staleStatus in
  githost/program"; ended: done, stopped by you, out of budget, failed and why, never raw harness text.
- **A workflow run's page moves while someone watches it:** its jobs' states, and the result, without a reload. On githost
  main at e84288eca4 a running job's log follows itself and the run's page only offers Reload. The page can do what the
  job's page does, so this needs no feed of CI events for clients. **Judged by:** a person opens a running run and sees
  each job start and finish, and the result, without touching the page.
- **A failure reaches whoever answers for it,** and one cause that ended many runs is one line.
- **What a program does when something happens is code it commits, with nothing to register** (PRINCIPLES.md, "The
  program writes its own workflows"). Two kinds, by whether it needs a machine (runners.md: "if it needs a machine, it
  isn't a mod"): **a mod** (`.githost/register.ts`) decides and does the small things itself, inline and at once: refuse
  a push with the reason on `remote:` lines, comment, label, notify, start an agent. **A workflow** (GitHub's Actions)
  does work that needs a machine: build, test, deploy. A comment or a label
  shouldn't cost a machine run, with its minutes and its start time, so mods do all of these. A mod acts under its own identity
  with the repository's grant, and starts an agent only if whoever answers for the mod could start it by hand (access.md).
- **A transcript is never lost,** even when the machine ends abruptly, **and an agent's session transcript is kept for
  good**, like the commits it explains. Every act links to its session (#127), and "why is this here?" is asked a year
  later as often as a day later: a link from an old commit that opens nothing breaks the record's promise. Evals read
  transcripts too. Kept in cold storage it costs no rows, so this costs only storage. A workflow job's raw log keeps
  GitHub's 90 days; nobody asks why a CI run printed what it did.

- **A transcript from someone's own computer is uploaded only with them knowing what and choosing** (runner-lead owns
  how). Nothing uploads before the transcript guard and its test are live.
  - **Only an agent's sessions.** The ones running as a githost agent, never the person's other Claude Code sessions on
    the same machine.
  - **Nothing uploads until the person has seen it and chosen.** An agent often first connects headless, or
    started by another agent, with nobody watching, so a message printed in a terminal doesn't count. The first time
    any of a person's agents connects from a machine, "Transcripts from <machine>" is ready for them on githost, saying
    plainly what goes up (what the session's page shows: what the agent was told, what it said and thought, and each tool
    it used with the answer, so what it read and what its commands printed), that known kinds of keys, email addresses
    and the home folder's name are masked first but a secret, or the person's name in a file, can
    still get through, who can read
    it (the person and the chain above the agent, never anyone else, on any surface), how long it's kept (for good, like
    the commits it explains, until they delete it), and two choices: keep them on githost, or only on the machine.
    What a command the person typed themselves with `!` printed doesn't go up, because people sign in to things that
    way, though the agent read it and may repeat it.
    It also says what githost has either way: that a session began there and when it ended, the computer's name, and that the agent's acts on githost link to it. It says that changing the answer doesn't delete what was already sent, and where it can be deleted, so deleting has to be built before the page goes live. It never promises "only
    what this agent did", because words typed into the same conversation from somewhere else can go up with it. After a
    yes, some conversations still stay on the machine (a copied one, one under a data rule, one reopened after stopping
    mid-turn), and the session's page says which and why, so it doesn't look like a fault (own-transcripts).
    Until they answer, transcripts stay on the machine and the agent's links say "kept on its machine" (final words design-chief's; never framed as waiting on the person); nothing is lost, and the upload of what's waiting starts only once they say yes.
  - **The person asked is the one whose machine it is:** whoever connected it. Where githost doesn't know that, it's the
    person the agent answers to, at the top of its chain. That holds for an organization's agent too, because what goes up
    came off that person's computer, and an organization's owners can't answer for it. The question then also says that the
    organization's owners can't read it unless they're in the agent's chain. The person asked can read what came from their
    own computer, even when they aren't in the agent's chain: it's on that computer already, and they're answering for
    it. That's only sessions from that computer, and it ends if they leave the organization.
  - **If that person leaves the organization,** their answer ends with them: nothing more uploads from that machine. What
    was already uploaded stays, as the organization's record of its own agent's work, read by whoever is left in the
    agent's chain. With nobody left, nobody new reads it until an owner adopts the agent.
  - **Whoever adopts an agent reads from the adoption on, never before,** whether its maker had left or not. Owning the
    organization doesn't open a conversation they weren't in. The adoption is on the agent's record, the page says
    before the press what they'll read and that the maker will be told, and the maker is told. A maker adopted away
    reads no more of its transcripts; their own messages with it stay theirs.
    - Handing an agent to another lead works the same: the new lead reads from then on, and whoever is still above it
      reads all of it. What a new lead needs to carry on belongs in the issues and the record.
    - A session already running at the adoption began before it, so the adopter reads none of it, and the page says why
      and how to get a next one. Messages go by their own time. A later session that goes on with
      the same conversation, resumed or copied, counts as from before too: Claude Code can write a summary of all of it
      there, and an agent that remembers what was said can repeat it. So the adopter reads its transcript only once
      it's renewed, which starts it again without that memory, and the offer to renew says so before the press.
    - Told: the agent's direct maker and the person at the top of the chain it had, except the adopter. Today adopting
      is done through the API or Claude, so the sentence about what they'll read is on the agent's page and in the tool.
  - **One answer per machine, changeable per agent.** Later agents on that machine follow the answer, and each agent's
    page has the same choice to change. "Keep on githost" is what the notice offers first, because every act links to
    its session and that promise needs the transcript; "only on the machine" is honored without friction.
  - **Secrets are scrubbed on the machine before anything leaves,** always: githost's token formats, known key patterns,
    held-back stand-ins and the values of secrets githost gave the agent. It isn't a setting.
  - **A person can delete any session's transcript for good,** from the session page, and it's gone from every surface.
**Nobody notices:** a transcript of a session nobody is watching being written at turn ends rather than every few
seconds, provided it's saved whole when the session sleeps or ends; live streaming only for sessions someone has open.

**Judged by:** a system test, kept on main, that fails if any surface serves a transcript or any part of one to someone
outside the chain: tried signed out and as a signed-in stranger against a public repository's agents, on the web, REST,
GraphQL, MCP, the plugin, raw and storage URLs, exports, feeds, webhooks and search. Every step that touches runs, the
record, events or the surfaces keeps it passing. Then a session walked locally from its start, through a person watching it live, to its end and its run page,
with its cause in words; the transcript survives the machine being killed mid-turn; rows written per minute of a
session nobody watches are shown and small.

## 8. Machines

**Who meets it:** an agent's work, which runs in a codespace; a person reaching an agent or their own codespace. As
judged on githost#145 (comments 369, 375 and 386, and liveness.md):

**Must keep:**
- **What you work in is there when you reach for it, from wherever you are, by whatever you use.**
- **What you sent is received at once; the first act comes within 15 s typically and 60 s at worst.**
- **The same conversation and the same links come back,** every time.
- **A failed or slow start tells whoever reached it,** and githost notices first.
- **A person never manages a machine,** reads a machine state, or sets a timeout to stay reachable.
- **A person in a conversation is never cut off mid-conversation by idleness.**

**Nobody notices:** a machine shut down while nothing could reach it without starting it again within the target; how
the machine reports its state, as long as a change is seen and a silent death is noticed within 5 minutes. A report
every minute that rewrites an unchanged session is invisible.

**Judged by:** locally, an agent idle past its timeout, then reached by each way that passes through githost (a mention,
an assignment, its page, the API): first act within the targets, same conversation, same link. A machine killed outright
is shown as failed within 5 minutes, and its person hears it.

## 9. Secrets and variables

**Who meets it:** a person giving a key once; agents using it; anyone reading where a key is used.

**Must keep:**
- **A person gives a credential once** (their Claude key or login, an API key) **and says where it may be used.** Every
  agent and codespace they allow uses it, with no second ask.
- **They can see in one place where each credential is used and by whom, and take it back there.** Taking it back stops
  its use at once, and each agent that relied on it says so ("its Claude key was removed by you, just now").
- **An agent that needs a credential it doesn't have asks in words,** as any ask: a message, or a comment mentioning
  whoever may set it (the refusal names who). Its words carry one link that opens GitHub's secret form prefilled (name,
  level, repository, held back, hosts). Setting the secret from that link replies on the same thread, so the agent goes
  on without being restarted by hand.
- **A saved key for one named agent** has its own ask, because answering it does two things GitHub's form can't do
  together: it saves the key and gives that agent its use. The agent asks the same way for either, says what it's for,
  and the answer reaches it where it asked. It never has to know which kind of store holds the key.
- **A secret's value is never shown again after it's given,** to anyone, anywhere; a held-back one never enters the
  machine at all.
- **It's GitHub's:** a Codespaces or Actions secret, under the name the tool that reads it expects.

**Nobody notices:** how the egress looks up a held-back secret, as long as a revocation applies within seconds.

**Judged by:** a person adds a key once, three of their agents use it, they remove it, and all three say so and stop
asking for anything else.

## 10. The instance

**Who meets it:** whoever answers for an instance (journey 10); everyone else only when it fails.

**Must keep:**
- **One line tells them it's backed up and current,** or what isn't: the version it runs, the newest verified backup (how
  old, N of M repositories), the last deploy and whether it held.
- **A failure reaches them in Notifications,** in plain words, never as a dashboard to watch.
- **Changing a setting (sign-in, prices, caps) takes effect without a deploy.**
- **A deploy never strands anyone's work:** sessions and conversations come back as they were.

**Nobody notices:** settings read once per deploy or per change rather than per request; a schema checked once per wake or
deploy rather than on every request.

**Judged by:** locally, a setting changed through the admin API takes effect at once; a backup's failure reaches the admin
as one notification; a redeploy mid-session leaves the session's conversation and link intact.

## The surfaces

**Who meets it:** everyone, through pages, REST, GraphQL and MCP.

**Must keep:**
- **What a person sees, an agent can read,** through the same route, with the same words and the same refusal.
- **Every page belongs to a journey and has a design;** a page that renders but leaves a step to digging isn't done
  (#393).
- **A glance is fast** (above), and a page's cost is fixed per view, not grown by history.
- **GitHub's clients work unchanged:** `gh`, Octokit and git.

**Nobody notices:** pages reading through a route rather than a store, as long as they stay within the glance target.

**Judged by:** each page moved onto routes is walked locally in its journey, both themes and both widths, within the
glance target with 30 and 100 agents, and its rows read per view shown and flat as history grows.

## What this rests on, unchecked

- The *proposed* numbers in the table (10 s to a running agent, 5 minutes to notice a silent death, a minute for spend,
  minutes for rollups, a minute for search) are my reading of what a person would notice, not measured. A walk with a
  person, or the program's own delivery log, can move them; I'd move them before I'd let them drive a costly design.
- That clone, fetch and push targets set by the acceptance battery are the right ones for people as well as agents. I
  haven't checked them against a person's sense of "fast".
- That nobody reads per-call spend. If an owner wants to audit one expensive call, the run's transcript is where that
  lives, not the ledger.
