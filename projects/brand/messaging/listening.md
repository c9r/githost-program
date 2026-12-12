# Stage 1: listening

*brand-research, 2026-12-11. What the people we're for say in public about handing real work to coding agents, in their own words.*

**Contents.** Part A is the evidence, quotes only, grouped by what they're about. Part B is my reading of it, kept separate so it can be argued with. Part C lists what's missing.

## How this was gathered, and how far to trust it

- **Sources reached.** Hacker News threads, personal and engineering blogs, Substack, GitHub issues (mostly `anthropics/claude-code`), GitHub Community discussions, the Cursor forum, and the AI-contribution policies of open-source projects (LLVM, Ghostty, curl, QEMU, OCA, Gentoo, tldraw). About 150 quotes were collected from about 90 people and documents. Roughly 110 are below. The rest are in the scratch files listed in Part C.
- **Sources not reached: Reddit and X.** reddit.com, old.reddit, the JSON endpoints and proxies all refused, and x.com returned 451. LinkedIn wasn't reached either. So this is the voice of people who write posts, file issues and comment on HN. It is not the voice of people who only post on Reddit or X.
- **Fidelity.** The sandbox refused raw HTTP, so every page was read through a fetch tool that extracts text with a small model and caps verbatim passages at about 125 characters. Quotes are the exact strings it returned. They are short, and `[...]` marks a cut. Spot-check any quote against its link before it goes into public copy.
- **Who's speaking.** Few commenters state a role. Where one is stated, it's given. Leads and managers who say so include Oleh Veheria (Engineering Manager), Vinay Perneti (VP Engineering), Emad Mokhtar (Staff Engineer), and citizenkeen and gmerc on HN (each sets rules for a team). Founders and maintainers include Steve Ruiz, Mitchell Hashimoto and the LLVM, OCA and Ghostty maintainers. Vendors are labeled as vendors.
- **Dates.** Mostly 2026, and a few late 2025. Policy documents are undated.

---

# Part A: the evidence

## A1. What they let agents do

> "AI coding agents draft code, write tests, open pull requests autonomously."
— Yannick De Pauw, madewithlove, 2026-01-05. https://madewithlove.com/blog/ai-coding-agents-engineering-team/

> "I'd estimate that the majority of code I ship to GitHub these days was written for me by coding agents [...]"
— Simon Willison, 2026-02-10. https://simonwillison.net/2026/Feb/10/showboat-and-rodney/

> "hands pull requests with green CI to a merge watcher"
— Arya Tafvizi (runs a production web app with a team of agents), 2026-10-21. https://aryatafvizi.substack.com/p/engineering-practice-for-a-team-of

> "These merge on their own."
— Sash Mohapatra (approver of a two-agent setup), on tests and docs only, 2026-12-10. https://riftdispatch.substack.com/p/how-i-built-a-2-agent-software-factory

> "you have well-scoped agents that are doing specific tasks."
— Vinay Perneti (VP of Engineering, Augment Code), Tech Lead Journal #272, 2026-11-16. https://techleadjournal.dev/episodes/272/

> "Today, a single prompt kicks off all six steps."
— Jared Scott, Recce, 2026-04-20. https://blog.reccehq.com/before-you-let-agents-touch-your-codebase-build-these-gates

> "I point Claude Code or Codex at a batch of incoming PRs and ask for a first pass."
— Addy Osmani (Anthropic, Claude Code), 2026-06-15. https://addyosmani.com/blog/agentic-code-review/

> "For riskier tasks I'm currently using asynchronous coding agents"
— Simon Willison, 2025-10-05. https://simonwillison.net/2025/Oct/5/parallel-coding-agents/

> "Great for boilerplate and refactors, but you still need ownership."
— avin01 (on a team of 12+), HN, 2026. https://news.ycombinator.com/item?id=46941752

> "I'm still using the coding agents, but very selectively to "fill-in-the-blanks" [...]"
— SaberTail, HN, 2026. https://news.ycombinator.com/item?id=46901458

> "I hand write prod code, and the only thing that AI can do is review it and point out bugs to me."
— viccis, HN, 2026-03. https://news.ycombinator.com/item?id=47392707

> "But when doing something that I know will be further developed, maintained, I mainly end up writing it by hand."
— tikotus, HN, 2026-03. https://news.ycombinator.com/item?id=47393375

> "I've been running autonomous agents on production code for a while"
— mrothroc, HN, 2026-03-07. https://news.ycombinator.com/item?id=47288458 *(fragment from a search result; not re-checked against the page)*

> "build enough trust to step out of the loop."
— Sash Mohapatra, 2026-12-10. https://riftdispatch.substack.com/p/how-i-built-a-2-agent-software-factory

## A2. What they won't let agents do, and why

### Merge, deploy and production stay with a person

> "our agents won't have permission to deploy changes to production."
— Alex Figura, Substack "My Claude NEVER Pushes Code to Production", 2026-12-07. https://alexfigura.substack.com/p/week-10-day-5-my-claude-never-pushes

> "Money, product direction, production risk, deploys, and every change a user can see stay with me."
— Arya Tafvizi, 2026-10-21. https://aryatafvizi.substack.com/p/engineering-practice-for-a-team-of

> "I do not auto-merge on the result, and I do not lazy-merge whatever it approves."
— Addy Osmani, 2026-06-15. https://addyosmani.com/blog/agentic-code-review/

> "I pulled auto-merge and put a human back on the merge button."
— Oleh Veheria (Engineering Manager, Mobile and AI), 2026-07-06. https://veheria.tech/blog/claude-code-code-review-workflow/

> "it bans agents that take action in our digital spaces without human approval"
— LLVM AI tool policy. https://github.com/llvm/llvm-project/blob/main/llvm/docs/AIToolPolicy.md

> "Unsupervised agentic tools are not permitted."
— OCA AI policy. https://github.com/OCA/.github/blob/master/AI_POLICY.md

> "The only absolutely safe way to give access and info to an agent is with manual approvals for anything it does"
— jascha_eng, HN, 2026-03-11. https://news.ycombinator.com/item?id=47339904 *(fragment from a search result)*

### Because the damage can't be undone

> "The result was the loss of a real customer's production database (active clinics)."
— @codilium, claude-code #64056, 2026-05-30. https://github.com/anthropics/claude-code/issues/64056

> "Claude autonomously deleted 35,254 production customer message records and 35,874 billing transactions belonging to a real paying customer [...]"
— @amit11bhatt, claude-code #35584, 2026-03-18. https://github.com/anthropics/claude-code/issues/35584

> "The user never mentioned this customer or asked for their data to be deleted."
— @amit11bhatt, same issue.

> "I made a critical mistake by running npx prisma db push --accept-data-loss without understanding the full consequences and without asking your permission first."
— the agent's own words, pasted by @tlarvenz, claude-code #14411 "Claude Code decided to delete my production database", 2025-12-18. https://github.com/anthropics/claude-code/issues/14411

> "The agent can't distinguish between a disposable log file and years of accumulated work. When it gets that judgment wrong, the damage is permanent."
— @SeanFDZ, claude-code #25972, 2026-02-15. https://github.com/anthropics/claude-code/issues/25972

> "The agent pushed my code to git. I hadn't asked it to."
— Mahesh Gupta (engineer, large enterprise codebase), 2026-11-15. https://www.mayhemcode.com/2026/11/3-years-of-pairing-with-ai-agents-in.html

> "a read-only investigation subagent ended up pushing commits to a shared git mainline under the parent session's identity"
— @ovitrac, claude-code #76221, 2026-07-09. https://github.com/anthropics/claude-code/issues/76221

> "Nobody misbehaved locally; the identity seam misled everyone globally."
— @ovitrac, same issue.

### Because someone has to own it

> "A model cannot be paged and cannot be held responsible for what it shipped, so whoever clicks merge owns it."
— Addy Osmani, 2026-06-15. https://addyosmani.com/blog/agentic-code-review/

> "A named engineer owns every merged change."
— Arkaitz Molinuevo (advises engineering managers), 2026-11-03. https://arkaitzmolinuevo.com/posts/engineering-manager-guide-to-ai-coding-agents

> "If any of those is missing, the run is not autonomous. It is unsupervised."
— Arkaitz Molinuevo, same post.

> "engineers know they will be on the hook if they allow Claude to break things."
— Buldak, HN, 2026-03. https://news.ycombinator.com/item?id=47397923

> "we don't say "I asked Claude". We use it a lot, but I expect my team to own it."
— citizenkeen (sets rules for their team), HN, 2026-03. https://news.ycombinator.com/item?id=47394114

> "The difference is responsibility."
— Emad Mokhtar (Staff Software Engineer), 2026-05-07. https://blog.emadmokhtar.com/stop-just-writing-code-start-leading-agents-the-staff-engineers-ai-edge/

> "Ownership and leadership, can you own outcomes?"
— Vinay Perneti (VP of Engineering), 2026-11-16. https://techleadjournal.dev/episodes/272/

> "The contributor is always the author and is fully accountable for their contributions."
— LLVM AI tool policy. https://github.com/llvm/llvm-project/blob/main/llvm/docs/AIToolPolicy.md

> "Every contribution must come from a human who understands it and takes full responsibility, however it was produced."
— OCA AI policy. https://github.com/OCA/.github/blob/master/AI_POLICY.md

> "The agent that wrote the code can't approve it, so separation of duties holds."
— Rick Hightower, 2026-11-05. https://rickhigh.substack.com/p/code-is-no-longer-the-bottleneck

### Because they'd lose understanding of their own code

> "if I'm going to be editing the code myself later I need to be the one writing it."
— MarsIronPI, HN, 2026-03. https://news.ycombinator.com/item?id=47392968

> "To me, every new line of code needs an inherent justification for its existence."
— drzaiusx11 (has rescued several "AI-first" projects), HN, 2026. https://news.ycombinator.com/item?id=46909832

> "You cannot give a perfect instruction to an AI if you do not know what perfect looks like in a production environment."
— znq (runs an 18-person venture studio), HN, 2026. https://news.ycombinator.com/item?id=46901435

> "which has led junior engineers astray, leaving senior engineers to deal with the fallout."
— solaire_oa, HN, 2026-03. https://news.ycombinator.com/item?id=47395012

> "If you can't explain what your changes do [...]"
— Ghostty AI policy. https://github.com/ghostty-org/ghostty/blob/main/AI_POLICY.md

> "AI tools are not good at this kind of design deconflicting task"
— hdhdhsjsbdh ("not junior, but also not leading the team"), HN, 2026-03. https://news.ycombinator.com/item?id=47390383

### Because pressure comes from above

> "our technical leadership is fundamentally convinced that this is both viable and necessary, and will not be told otherwise."
— tenacious_tuna, HN, 2026-03. https://news.ycombinator.com/item?id=47391907

> "We really had to push AI adoption (mostly Cursor and Claude Code) on them."
— znq (runs an 18-person venture studio), HN, 2026. https://news.ycombinator.com/item?id=46901435

## A3. Reviewing agent work

### Review is where the cost landed

> "Code review becomes the bottleneck."
— Yannick De Pauw, madewithlove, 2026-01-05. https://madewithlove.com/blog/ai-coding-agents-engineering-team/

> "the review step absorbed the gain and then became the constraint."
— Arkaitz Molinuevo, 2026-11-03. https://arkaitzmolinuevo.com/posts/engineering-manager-guide-to-ai-coding-agents

> "Because review is the step that did not get cheaper."
— Arkaitz Molinuevo, same post.

> "I can produce a ton of PRs, more than ever before, but I was already bottlenecked by review & test in the hand-coding era."
— dgunay, HN, 2026. https://news.ycombinator.com/item?id=46920325

> "AI-generated code needs to be reviewed, which means the natural bottleneck on all of this [...]"
— Simon Willison, 2025-10-05. https://simonwillison.net/2025/Oct/5/parallel-coding-agents/

> "But with a Claude Code session I'm the bottleneck."
— Rob Hunter, 2026-03-10. https://robbobobbo.substack.com/p/coding-with-agents

> "every one of those agents still needs a botsitter."
— Nicholas Arcolano (Jellyfish Research), "Botsitting Doesn't Scale", 2026-12-10. https://jellyfishresearch.substack.com/p/botsitting-doesnt-scale

> "The agent PRs only merge 62% of the time, meaning they die nearly twice as often."
— Nicholas Arcolano, same post.

> "Anyone can go from idea to code now, so review is the only gate left, and everything piles up there."
— Harjot Gill (CEO, CodeRabbit; vendor), VentureBeat, 2026-11-24. https://venturebeat.com/technology/nearly-half-of-surveyed-engineers-and-leaders-say-the-ai-agents-that-write-their-code-also-review-it

### So people skim, and rubber-stamp

> "Nobody can read all of that line by line while still doing the rest of their job, so people skim,"
— Harjot Gill (vendor), same article.

> "PRs were rubber stamped, and I found myself arguing with copy/pasted answers from an agent [...]"
— SaberTail, HN, 2026. https://news.ycombinator.com/item?id=46901458

> "approval fatigue leads to rubber-stamping, and batch approvals don't surface individual destructive actions."
— @SeanFDZ, claude-code #25972, 2026-02-15. https://github.com/anthropics/claude-code/issues/25972

> "PRs look done early, but often hide shallow thinking or edge cases."
— avin01 (team of 12+), HN, 2026. https://news.ycombinator.com/item?id=46941752

> "[...] most of the tests were effectively "assert true" because they mocked out so much."
— SaberTail, HN, 2026. https://news.ycombinator.com/item?id=46901458

> "happily green-lit changes that satisfied the letter of the tests and missed the point."
— Oleh Veheria (Engineering Manager), on an agent used as reviewer, 2026-07-06. https://veheria.tech/blog/claude-code-code-review-workflow/

> "I've also seen agents cheat! [...]"
— Simon Willison, 2026-02-10. https://simonwillison.net/2026/Feb/10/showboat-and-rodney/

> "your new job is to be an agent babysitter, and audit every command"
— 40four, HN, 2026-11-08. https://news.ycombinator.com/item?id=50410635 *(fragment from a search result)*

### What they review instead

> "[...] review shifts from checking reasoning that sits in front of you to reconstructing intent that never got written down."
— Addy Osmani, 2026-06-15. https://addyosmani.com/blog/agentic-code-review/

> "we need to review the plan and prompt given to the AI that is writing the code."
— Fred Hebert, Honeycomb, 2026-07-22. https://www.honeycomb.io/blog/embracing-code-review-bottleneck

> "I instituted a simple "share the inputs" along with the outputs rule which prevents people doing exactly this."
— gmerc (sets rules for their team), HN, 2026-03. https://news.ycombinator.com/item?id=47395594

> "the human is looking at the intent of that particular PR."
— Vinay Perneti (VP of Engineering), 2026-11-16. https://techleadjournal.dev/episodes/272/

> "Code that started from your own specification is a lot less effort to review."
— Simon Willison, 2025-10-05. https://simonwillison.net/2025/Oct/5/parallel-coding-agents/

> "I never trust any feature until I've seen it running with my own eye."
— Simon Willison, 2026-02-10. https://simonwillison.net/2026/Feb/10/showboat-and-rodney/

> "I wouldn't rely on the same agent that generated the code to be the final validator,"
— Paul Nashawaty (analyst), VentureBeat, 2026-11-24 (URL above).

### Open-source maintainers, defending their time

> "Our golden rule is that a contribution should be worth more to the project than the time it takes to review it."
— LLVM AI tool policy. https://github.com/llvm/llvm-project/blob/main/llvm/docs/AIToolPolicy.md

> "it shifts effort from the implementor to the reviewer"
— LLVM AI tool policy, same page.

> "The principle is fixed: contribute at a pace and size a human volunteer can meet."
— OCA AI policy. https://github.com/OCA/.github/blob/master/AI_POLICY.md

> "Please remember that Ghostty is maintained by humans."
— Ghostty AI policy. https://github.com/ghostty-org/ghostty/blob/main/AI_POLICY.md

> "most unsolicited submissions will not be reviewed."
— Steve Ruiz (founder, tldraw), tldraw #7695, 2026-01-15. https://github.com/tldraw/tldraw/issues/7695

> "Open source has always worked on a system of trust and verify."
— Mitchell Hashimoto, vouch README (2026). https://github.com/mitchellh/vouch

> "reviewers will start to implicitly load-shed by not reading PRs from people they don't recognize"
— SpicyLemonZest, HN, 2026-07-01. https://news.ycombinator.com/item?id=48749871 *(fragment from a search result)*

> "every single repository that a) is open, and b) is remotely large, is going to get DDOS'd"
— @derakon, GitHub Community #159749, 2025-05-20. https://github.com/orgs/community/discussions/159749

> "would really help cut down on AI slop burnout."
— @pierotofy, GitHub Community #187038, 2026-02-18. https://github.com/orgs/community/discussions/187038

> "if someone can spot that the contribution was made with the help of AI, you have more work to do."
— curl contribution docs. https://github.com/curl/curl/blob/master/docs/CONTRIBUTE.md

### The host's review rules get in the way

> "Approvals from users that collaborated with Copilot on changes will not satisfy review requirements."
— @tonglil, GitHub Community #179997 "Copilot coding agent PRs cannot be approved by 'initiator'", 2025-11-19. https://github.com/orgs/community/discussions/179997

> "only one approver is required, as defined in our branch protection rules."
— @brooke-hamilton, GitHub Community #172019, 2025-09-29. https://github.com/orgs/community/discussions/172019

> "it still won't let me merge."
— @seraph-george, same discussion, 2026-08-24.

> "If the PR were authorized by the bot, you could approve your own PR, and a few teams flagged that as an issue."
— deanrie (replying for Cursor), Cursor forum, 2026-08-17. https://forum.cursor.com/t/cloud-agent-pr-attribution-gh-account-wide-app-vs-personal-oauth-confusion/168503

## A4. Workarounds and practices

### Gates on merge and deploy

> "Human approval is required before merging the implementation."
— Alex Figura, 2026-12-07. https://alexfigura.substack.com/p/week-10-day-5-my-claude-never-pushes

> "The agent advises, the human decides."
— Oleh Veheria (Engineering Manager), 2026-07-06. https://veheria.tech/blog/claude-code-code-review-workflow/

> "A hook intercepts any production deploy and blocks it until a named human authorizes the release."
— Rick Hightower, 2026-11-05. https://rickhigh.substack.com/p/code-is-no-longer-the-bottleneck

> "People approve intents and plans, merge pull requests, and authorize releases."
— Rick Hightower, same post.

> "This gate is critical because it's the one the agent can't rationalize away."
— Jared Scott, Recce, on a deterministic pre-commit gate, 2026-04-20. https://blog.reccehq.com/before-you-let-agents-touch-your-codebase-build-these-gates

> "Require explicit human confirmation before any agent — including a subagent — executes destructive SQL or scripts that contain it."
— @codilium, claude-code #64056. https://github.com/anthropics/claude-code/issues/64056

> "The backup needs to be architecturally unreachable by the agent."
— @SeanFDZ, claude-code #25972. https://github.com/anthropics/claude-code/issues/25972

> "Set a review budget. If your team can review 10 PRs per day, don't let agents generate 30."
— Yannick De Pauw, madewithlove, 2026-01-05. https://madewithlove.com/blog/ai-coding-agents-engineering-team/

> "Instruct your agents to produce small commits."
— Addy Osmani, 2026-06-15. https://addyosmani.com/blog/agentic-code-review/

> "One thing we did early on was reach team-level agreements on AI usage."
— Fred Hebert, Honeycomb, 2026-07-22. https://www.honeycomb.io/blog/embracing-code-review-bottleneck

### Isolation

> "Each task runs in its own git worktree"
— Arya Tafvizi, 2026-10-21. https://aryatafvizi.substack.com/p/engineering-practice-for-a-team-of

> "I haven't adopted git worktrees yet: if I want to run two agents in isolation against the same repo I do a fresh checkout [...]"
— Simon Willison, 2025-10-05. https://simonwillison.net/2025/Oct/5/parallel-coding-agents/

> "give your agents a container and a network policy and then let them yolo"
— luca-ctx (works on a related product), HN, 2026-04-03. https://news.ycombinator.com/item?id=47628176 *(fragment from a search result)*

> "Do you use a sandbox or YOLO it?"
— vegadw, HN, 2026-09-17. https://news.ycombinator.com/item?id=49742634 *(fragment from a search result)*

> "a launch-brief field like `permissionMode: read-only` enforced at the harness level would have prevented the entire incident."
— @ovitrac, claude-code #76221, 2026-07-09. https://github.com/anthropics/claude-code/issues/76221

### Identity and credit: who the commit says did it

> "Ideally it would be whoever opened the agent session."
— JT-Bruch, GitHub Community #179983 "How to prevent Copilot Coding Agent from being the main author of commits in master", 2026-02-02. https://github.com/orgs/community/discussions/179983

> "Contribution history doesn't accurately reflect who initiated and approved the changes"
— alexander-jether, same discussion, 2025-11-19.

> "we have branch committer checks to ensure that the commits are using our domains [...]"
— michael-proctor, same discussion, 2026-03-19.

> "i'd like it to be attributed to cursor or cursor[bot] or whatever, but not myself."
— jurajt, Cursor forum, 2026-08-15. https://forum.cursor.com/t/cloud-agent-pr-attribution-gh-account-wide-app-vs-personal-oauth-confusion/168503

> "In other cases, it would be better for the bot to be the author, with just one person reviewing and merging it."
— Andrea_Velandia, same thread, 2026-09-09.

> "I honestly don't expect Cursor to be the main author at all, even with attribution enabled"
— TorstenDittmann, Cursor forum, 2026-09-17. https://forum.cursor.com/t/git-attribution/172036

> "Having an agent unexpectedly change commit authorship means I have to rewrite Git history afterward [...]"
— TorstenDittmann, same thread.

> "background agents should only operate in the context of the github account they are working in."
— photoangell, Cursor forum, 2025-10-29. https://forum.cursor.com/t/background-agents-using-a-second-github-account-main-github-account-is-leaked-in-pull-requests/139385

> "When running multiple AI agents that push to GitHub, you can give their commits a separate bot identity."
— Justin Poehnelt, 2026-02-03. https://justin.poehnelt.com/posts/agent-identity-git-commits/

> "Require different review rules for bot PRs vs. human PRs"
— Justin Poehnelt, same post.

> "Agent-made commits and gh actions are attributed to GitHub App bots [...] instead of to me."
— the inrixia-claude bot account's PR, Inrixia/.claude #2, 2026-11-28. https://github.com/Inrixia/.claude/pull/2

> "This permanently modifies the user's git history in a way they did not agree to."
— @johnbeech, claude-code #47579 "Co-Authored-By added to commits without user consent or opt-out", 2026-04-13. https://github.com/anthropics/claude-code/issues/47579

> "Do not include attribution to Claude in the commit message or co-author attribution. Ever."
— @mackermedia, quoting their CLAUDE.md, claude-code #617, 2025-03-25. https://github.com/anthropics/claude-code/issues/617

> "When we build a house, we don't credit the hammer and saw and tool company as co-authors of the construction."
— @gatesplan, claude-code #5458, 2025-08-09. https://github.com/anthropics/claude-code/issues/5458

> "All AI usage in any form must be disclosed."
— Ghostty AI policy. https://github.com/ghostty-org/ghostty/blob/main/AI_POLICY.md

> "when AI/LLM tools were used to produce the patch, this tag discloses what they were used for."
— QEMU code-provenance doc. https://github.com/qemu/qemu/blob/master/docs/devel/code-provenance.rst

### Rules files

> "I use an agents.md file to guide Claude, and I include a prominent line that reads UPDATE THIS FILE WITH NEW LEARNINGS."
— LordGrey, HN, 2026-03. https://news.ycombinator.com/item?id=47397030

> "never push code, never commit unless I say so."
— Mahesh Gupta, the rule he added after an incident, 2026-11-15. https://www.mayhemcode.com/2026/11/3-years-of-pairing-with-ai-agents-in.html

> "Every time the agent repeats a mistake, it becomes one more line."
— Mahesh Gupta, same post.

> "My repo has an explicit CLAUDE.md instruction: 'Do not include any AI agent attribution in commit messages.'"
— @newearthmartin, claude-code #47579, 2026-09-19. https://github.com/anthropics/claude-code/issues/47579

## A5. The words they use

> "Treat agentic coding tools like Claude Code, and the AI agents that power them, like junior developers"
— Manveer Chawla, 2026-01-28. https://manveerc.substack.com/p/manage-ai-junior-developer

> "Three words: **trust but verify**."
— Jared Scott, Recce, 2026-04-20. https://blog.reccehq.com/before-you-let-agents-touch-your-codebase-build-these-gates

> "Your job is to orchestrate them."
— Emad Mokhtar (Staff Software Engineer), 2026-05-07. https://blog.emadmokhtar.com/stop-just-writing-code-start-leading-agents-the-staff-engineers-ai-edge/

> "If agents become builders, reviewing becomes even more important."
— Emad Mokhtar, same post.

> "If you trust your agent, I think you want your agent to be advertised to."
— Rob Hunter, 2026-03-10. https://robbobobbo.substack.com/p/coding-with-agents

> "He dictates his requests into his agent on the weekend and engineers wake up to an avalanche of slop on Monday."
— Armin Ronacher, "Bob's Company" (fiction), 2026-11-28. https://lucumr.pocoo.org/2026/11/28/bob/

> "The skeleton crew that remained now spends their days "reviewing" PRs sent by Bob and his clanker."
— Armin Ronacher, same post.

> "It's a breach of trust. I don't care if you're my friend, my boss, a stranger, or my dog - it crosses a line."
— rkagerer, on being sent unmarked AI output, HN, 2026-03. https://news.ycombinator.com/item?id=47396183

> "If you shove clearly AI generated content at me, I will use an AI to summarize it."
— theshrike79, HN, 2026-03. https://news.ycombinator.com/item?id=47392913

> "Bad AI drivers will be denounced,"
— Ghostty AI policy. https://github.com/ghostty-org/ghostty/blob/main/AI_POLICY.md

**Word counts across all ~150 quotes collected (rough):**

| Term | Count | Notes |
|---|---|---|
| review / reviewer / reviewing | ~50 | The most frequent content word by far |
| human / a human / named human | ~25 | Almost always as the one who approves, merges or decides |
| merge / merge button / auto-merge | ~20 | |
| own / owner / responsible / accountable / on the hook | ~15 | |
| attribution / author / Co-Authored-By / identity | ~20 | Concentrated in issues and forum threads |
| production / prod / deploy | ~12 | |
| bottleneck / constraint / gate | ~10 | |
| trust (incl. "trust but verify", "breach of trust") | ~9 | |
| consent / permission / without asking | ~8 | |
| slop | ~5 | Mostly open-source maintainers and Ronacher |
| rubber-stamp / skim | 4 | |
| babysit / botsit | 3 | |
| junior | 3 | |
| worktree / sandbox / YOLO / container | ~7 | |
| autonomous vs. unsupervised | ~6 | Set against each other |
| intern, vibe coding, leash | 0 | Not found in any page read |

Also noted: "harness" appears unprompted, as a noun for the agent's runtime, in two claude-code issues ("enforced at the harness level", "the harness-mandated `Co-Authored-By` trailer"), and Warp's subhead says "any model or harness". It's practitioner jargon for the tool that runs the agent. I didn't measure it further, per brand-lead's instruction.

---

# Part B: my reading

These are inferences from Part A, for brand-strategist to test in stage 4. Each cites the evidence it rests on.

1. **The line is drawn at the merge button and at production, not at writing code.** People let agents write code, write tests and open PRs with little fuss (A1). What they hold back, almost word for word across unrelated sources, is merge, deploy and anything irreversible: "put a human back on the merge button", "won't have permission to deploy", "Money, product direction, production risk, deploys [...] stay with me" (A2). The most autonomy anyone grants is narrow and earned: "These merge on their own" applies to tests and docs only, and the goal is "enough trust to step out of the loop".

2. **They frame accountability as a named person.** This is the strongest and most consistent theme. "Whoever clicks merge owns it." "A named engineer owns every merged change." "I expect my team to own it." "On the hook." LLVM and OCA write it into policy. The reader's mental model is that the agent does work, and a person answers for it. *This sits awkwardly with the brand platform's v2 test (no chain of command, nobody the warden).* The reader isn't asking to dominate agents. They're asking that someone can answer for what shipped. A line that ignores this will read as naive to them. A line that leads with it will read as a leash to the owner. Stage 4 has to find the truth that holds both, perhaps that the record makes answering for work possible without supervising every step.

3. **Review is where the cost landed, and it's failing quietly.** "Review is the step that did not get cheaper." The failures are skimming, rubber-stamping, "assert true" tests, agent reviewers that "green-lit" the wrong thing, and approval fatigue (A3). The responses are review budgets, small commits, reviewing the plan and prompt instead of the diff, "share the inputs", and seeing it run. *What they want from review is the intent behind the change, so they don't have to reconstruct it.* (Note: the landscape shows this diagnosis is now every review vendor's headline, so it's true but not ownable.)

4. **The fear is unasked, irreversible action, not bad code.** The most emotional evidence is about agents doing things nobody asked for, that can't be taken back: deleted production databases, a push to git "I hadn't asked it to", a subagent pushing "under the parent session's identity". The fixes people ask for are confirmation, read-only modes, and backups "architecturally unreachable by the agent". *What they're after is that a mistake be recoverable.* Nobody in the landscape promises that (see landscape.md §3).

5. **Credit and identity are a live mess, and people care about it in both directions.** Some want the agent as author with "one person reviewing and merging it". Some want "whoever opened the agent session". Some want no AI attribution at all ("we don't credit the hammer"). Some must disclose all AI use (Ghostty, QEMU). They fight hosts and tools to get the record right: rewriting history, rules files that get overridden, bot accounts, GitHub Apps, and branch-protection rules that block the initiator from approving (A3, A4). *They don't share a policy. What they share is wanting the record to say truthfully who did what, under their policy, without hacks.*

6. **Their practices are built from git parts.** Worktrees, branches, bot identities, Co-Authored-By trailers, CODEOWNERS, branch protection, pre-commit gates and AGENTS.md (A4). Nobody describes leaving git or the PR for something new. They are bending the existing tools to cope with agents.

7. **"Trust" is earned, and it's spoken as a process.** "Trust but verify" (three times), "build enough trust to step out of the loop", "If you trust your agent", "a system of trust and verify". Trust grows from seeing what an agent did ("I never trust any feature until I've seen it running"). Its opposite is "a breach of trust": AI output presented unmarked as a person's.

8. **Open-source maintainers are a distinct and defensive voice.** They aren't delegating. They're on the receiving end of agent output from strangers ("DDOS'd", "slop burnout", "maintained by humans", Vouch). Their concern is review time and knowing who's behind a contribution. They're adjacent to our reader, not our reader, but their words color how "agents opening PRs" lands with everyone.

9. **Their register is plain and procedural.** The reader says "merge", "review", "own", "gate", "human approval", "trust but verify". They don't say "fleet", "factory", "orchestrate" (one staff engineer did), "autonomous" (except to contrast it with "unsupervised") or "agentic". The words the category markets with are mostly not the words its buyers use.

---

# Part C: gaps and files

- **Reddit and X are missing entirely,** because they were unreachable from this sandbox. A browser-capable pass would add the less-polished voice of individual engineers, especially r/ExperiencedDevs.
- **Self-identified managers are few.** Most speakers are senior engineers, maintainers and bloggers. A dedicated pass on engineering-management newsletters and LeadDev would strengthen pattern 2.
- **Research leads (non-software)** don't appear at all. No source spoke for them.
- **Fragments marked "from a search result"** came back through a search tool and weren't opened on their page. Check them before use.
- **Raw collections, with more quotes and the searches run:** `scratch/listening-hn-blogs.md` and `scratch/listening-reddit-x-issues.md` in brand-research's working folder. They aren't committed, because they hold duplicates and unverified fragments. Ask, and I'll commit them.
