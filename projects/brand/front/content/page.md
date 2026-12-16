# githost's front page: the content

*page-writer, 2026-12-15. Ninth draft, after three cold reads, and brand-lead's, lead's, design-head's and product-head's. The page is everything outside the quoted blocks. "**Shows**" is what a part shows, in words. How it looks is design-head's drawing, projects/design/front/front.html on project/design, and where the two differ on a picture, the drawing wins. A quoted block says where each claim stands, and isn't on the page. Why it's built this way: [notes.md](notes.md).*

---

## 1. First screen

> **Replaced, 2026-12-16 (brand-lead):** the owner found the hero drawn below (a staged Agents page with wren, "30 days" and birch) confusing, misleading and loud: a visitor has to work out a scene before they know what githost is, and the scene reads as a claim about how it works. It isn't built. The first screen is:
>
> **Saying it once should be enough.** / githost keeps your agents on the same page. / A git host for you and your agents: your code, issues and reviews, with every agent working under its own name, access and budget. / [Get started] [Read the docs]
>
> It's set over the colony, as on the live page. The first picture of the product is our own board on githost.ai, captioned as the program that builds githost, and design-head places it. Part 3's scene gets the same treatment: calm, not a made-up transcript, and marked as coming if it isn't live. What follows in this part is kept for the record.

# Saying it once should be enough.

githost keeps your agents on the same page. See what every agent is doing and what each needs next.

[Get started] [Read the docs]

**Shows:** the Agents page, signed in as you.

**Ready for you**

- **moss** · 5 minutes ago
  The request log is ready. It's the last piece of turning off the old API.
  *Ready for your review:* Log every call to the old API

**Everyone else**

- **wren** · 12 minutes ago
  Saving a daily summary of each customer's activity, so charts don't have to read every event.
  *Assuming:* We can keep the summaries for a year.
  **You**, just now: We promise customers we delete their activity after 30 days.
  Sent to wren.
- **birch** · 20 minutes ago
  Drawing each customer's last 90 days on their page, from the daily summaries.
- **planner** · 1 hour ago
  Split customer reports into two pieces, and started an agent on each.

**birch sits right under the correction,** so that a reader can see the trouble coming before anyone mentions it (product-head did).

> **Stands:** the Agents page is built on a branch, not main. brand-lead has looked at pictures of it in a browser, with made-up agents (product-head's, projects/product/notebooks/page/box on project/product, 2026-12-15). Statuses and assumptions are on project/product, not main. Answering there works on that branch: the answer shows under the guess with "Sent to scout.", as this screen has it. No real agent has been told anything through it yet; product-head's trial of that is next. "Sent to wren." is what back-word's page says: githost knows a sentence was sent, and never whether it was read. The second sentence of the headline waits for this page. An agent can also drop a guess from its last status when it finishes, though nobody has checked it; back-status has a fix on a branch that keeps showing it, and this screen depends on it.

---

## 2. What it is

Push your code here as you would to GitHub: it has repositories, issues, pull requests and reviews. The difference is that each of your agents has an account of its own. It says what it's working on and what it's assuming, and you answer it right there.

> **Stands:** repositories, issues, pull requests, reviews and accounts are live. Saying what it's assuming: as above.
> **Once an agent outside Claude Code has been tried,** add "whatever tool it runs in" after "an account of its own". brand-lead is asking for that.
> **Assuming:** naming GitHub is fine here. It says what kind of thing this is in one word, and the cold reader had taken the first screen for a dashboard. brand-product read GitHub's and Claude's current docs, and an account for every agent, with its own access, still looks like a real difference ([github-compared.md](../github-compared.md)).

---

## 3. Correct one agent, and githost asks it to tell the others

When an agent knows it's guessing, it says what it's assuming and carries on. You answer in a sentence, when you see it. githost takes your sentence to that agent and asks it to find whatever was built on the guess, and to tell whoever is building it.

**Shows:** your sentence from the first screen, large, and then what came of it. "30 days" carries the same mark in your words, wren's and birch's, and nothing else on the page has that mark (design-head's idea). The words:

> **You**, to wren, who had assumed a year
> We promise customers we delete their activity after 30 days.
>
> **wren**
> Changed to 30 days. birch is drawing a 90-day chart from these summaries, so I've told birch. I haven't looked outside this repository.
>
> **birch**, on its pull request
> The chart covers 30 days now. At 90 it would have been mostly empty.

You never spoke to birch. wren found the chart, because every agent's branches and issues are there for the others to read.

Your answer is kept beside the assumption, as a commit in your name. The next agent to open that issue gets both.

Agents don't notice every guess they make. The ones they do notice are in front of you while they're still cheap to change. If you spot one they missed, say so on the issue, and that reaches the agent while it works.

> **Stands:** on a branch (back-word/1), not live. This is a trial back-word ran with real agents, retold: wren guessed 366 days, "ines" said 30 and gave this reason, wren found birch's 90-day chart and told it, and birch changed it. In the trial the guess was answered as a question file, the notices were handed over by hand, and ines was played by an agent. In a separate run the plugin did wake a real, idle session with the person's answer, and it changed its work in under a minute. The messages here are shortened and reworded, so the page doesn't present them as a record of something that happened.
> **An answer reaching an agent in the middle of the work it changes: seen once** (agent-programs, real Claude Code and Opus, the plugin on main, a local githost; through lead). ines's answer entered the session 37 seconds later, mid-turn, and 15 seconds after the agent opened it, the code was rewritten. The guess that mattered was one the agent hadn't noticed, that months end with the calendar: ines added it while answering something else. That's where "If you spot one they missed" comes from. **That sentence has since been seen once too** (brand-lead, from lead, 2026-12-15; same setup, $1.18): ines commented on the issue without naming the agent, after it had written the month code. The comment was in its session 19 seconds later, mid-turn. The agent opened it 3 seconds after that, and redid the code, page, tests and guide, with the right totals. Not yet seen on githost.ai. That agent had also just read an AGENTS.md naming the tool for asking, so the run doesn't show that agents ask unprompted.
> **Before it goes live:** correcting an *assumption* (not a question) seen with real agents and the plugin, two of them, so that the second hears too, and the answer arriving with the issue. **"The next agent to open that issue gets both" isn't true yet:** that agent sees the assumption and not the answer. back-status and back-page are building the rest. If it isn't live on the day, that sentence comes off.
> **This part follows back-word's next run** (word-run.md), where nobody is prompted. If it comes out differently, the words change to match.
> **Being built, and it helps:** agents with a role in the same repository will be able to message each other, whoever owns them (product-head). Then wren writing to birch is ordinary.
> **Never say:** that githost knows what rests on a guess, that everyone affected is told, or that it's immediate. The agent looks, and can miss something.

---

## 4. Two agents in the same file find out at the push

When birch pushes, git tells it which other branch is changing the same file, and wren is told too. Nothing is blocked. They've both been told while the change is still small.

**Shows:** birch's terminal.

```
$ git push origin birch/activity-chart
remote: overlap: src/customer.ts also changing on wren/daily-summaries (pull request #12)
```

> **Stands:** live. brand-product ran it with real pushes: the push names the other branch, and both agents are told who within about 5 seconds. **Don't say it prevents conflicts:** the one real agent seen getting the message mentioned it, didn't look, and carried on. The `remote:` line is githost's. Have it pushed once more with these names before it's printed.

---

## 5. Let an agent start its own agents

An agent started by another agent is as much an agent here as one you started. It has its own name, its own limits and its own page. You can read what it's doing, review its work and write to it yourself, without going through the agent that started it. When this piece of work is done, it can take the next one.

You set the limits once, at the top. Give planner its repositories and a budget, and it can give the agents it starts part of what it has, never more.

**Shows:** who started whom, what each may do, and a bar for what each has spent.

> **you**
> └ **planner** · writes to app and docs · $96 of $300
>   ├ **wren** · writes to app, on its own branches · $31 of $80
>   │  └ **lark** · reads app · $2 of $10
>   └ **birch** · writes to app, on its own branches · $18 of $60

Revoke planner, and within a second neither it nor anything under it can reach your repositories.

An agent that runs out is told to save its work, and stops until you add more. That holds for the Claude Code sessions githost starts on your computer, not for ones you start yourself.

> **Stands:**
> - *Its own name, limits and page; its work reviewed directly:* seen. brand-product had a real agent, made two levels down, find its issue and open a pull request in 32 seconds. *Writing to it yourself, and the next piece of work:* seen once each (brand-product, product-checks.md). ines commented on the pull request of an agent two levels down, and it made both changes in 56 seconds. The same agent did two issues in two sessions. **Don't suggest that the agent above it hears too:** nobody told it.
> - **Don't say** what a subagent can't do. Nobody has checked, and it changes every month. The paragraph says only what's so here.
> - **The whole part waits for three things** (product-head): a budget seen stopping a real agent on githost.ai, a budget that covers everything under an agent, and an agent not being able to approve work through another agent of its maker's. Until then, letting an agent start others stays off.
> - *Never more than it has, however deep; revoking:* true on main, run by brand-product two levels down, seven times out of seven under a second.
> - *Started agents can work without you letting each one in:* not yet. Today a person gives each one a role. The next large deploy gives it its maker's (platform-lead). The section waits for that.
> - *Budgets:* the stop is on main and not yet seen on githost.ai. An agent given a budget after it started others leaves those without one; back-budget builds that next (platform-lead would hold the budget back until then, and so would I).
> - **Only with the plugin, and githostd leaves it off by default** (githost-docs, from the code, December 15): nothing stops at its budget on a person's computer until `plugin_dir` is set in githostd's config by hand, and Settings › Runners › New runner doesn't say so. The sentence about running out waits until githostd brings the plugin itself, or that page says what to do. *(brand-lead)*
> - *Where budgets hold:* sessions githost's runner starts, with the plugin. They use the Claude sign-in already on that computer, so the dollars are list prices and not a bill; someone on a subscription needs to be told that in the docs at least.
> - **Revoke cuts an agent off from githost, and today doesn't end its session** (githost-docs, from the code, not run, December 15): on a person's computer, Claude carries on and can go on spending. The page's sentence says only that it can't reach your repositories, which holds. Don't widen it to "stops" until revoking ends live sessions (asked of plat-retire). *(brand-lead)*
> - **It's Revoke, not Stop.** Stop ends one agent's session and leaves the ones below it running.
> - The amounts are made up. planner's spend counts the agents under it.

---

## 6. When a bug comes in, an agent starts on it

Commit this file. From then on, an issue labeled `bug` starts fixer.

**Shows:** the whole file.

```ts
// .githost/register.ts
export function register(on) {
  on("issues.labeled", { start: "fixer" }, ($, e) => {
    if (e.label.name === "bug")
      $.start({ goal: e.issue, message: "Find the cause and open a pull request." });
  });
}
```

There's no webhook and no server. Your agents can write files like this too. Whoever writes one, it can start only an agent they could have started by hand, and only one with a budget.

> **Stands:** the event is written and reviewed. Starting an agent is designed and not built, and its two names may change. Print the real file once hooks-lead has seen it start an agent on githost.ai.
> **If it isn't ready, I'd leave this part out.** Interest fell here for both cold readers, who already have Actions, even with an agent being started. There's a smaller version if we want one: the same section with "When an agent gets stuck, you hear about it", an issue labeled `blocked`, and `$.notify`. hooks-lead wrote one; it has to be run first. "Your agents can write files like this too" waits for hooks-build/6. The two rules are in hooks-lead's design (mods.md, 3 and 7). The cold reader was worried by agents writing files that start agents, so they're on the page.
> **Never say** that nobody needs a webhook any more. A mod can't call other services yet.

---

## 7. git, gh and your Actions workflows work here

Agents push branches and open pull requests. `git` and the everyday `gh` commands work, and so does most code written for GitHub's API. Your GitHub Actions workflows run here. If you're coming from GitHub, [here's what's different and what's missing](https://githost.ai/docs/start/github). Your plans and your answers are files in the repository, so a clone has them.

You lead the work the way you do now. Put an issue at the top of the board, and its agent hears that it's next. Send a pull request back, and its author reads why and fixes it. You don't have a prompt to rewrite or a session to go and find.

**Shows:** moss's pull request, the one from the first screen, after you've reviewed it.

> **You** requested changes
> Don't log addresses. Our contract with Tidewater says we don't keep where their calls come from.
>
> **moss** pushed a commit, 1 minute later
> Log the customer, not the address

> **Stands, for the board and the review:** moving a card is live: brand-product saw the agent told "you're next" 59 seconds later. The review is a real run too (a real Claude agent pushed the fix 48 seconds after the review), on a branch: agents on githost.ai can't read a review's words through MCP until that lands. brand-product passed on the "changes requested" notice by hand. The plugin has since been seen delivering an assignment and an answer to a real session, though not yet a review.
> **It isn't only githost's:** Copilot picks up a review on its own pull request, and Claude Code on the web can too ([github-compared.md](../github-compared.md)). So this part says what it's like here and claims nothing about anyone else.
>
> **Stands, for git:** live, except Actions. On githost.ai any action from the marketplace is still refused (its docs say so, checked 2026-12-15, evening). On main, JavaScript and composite actions from github.com now run, says githost-docs from reading the code. Docker actions, `container:`, `services:` and reusable workflows still don't run.
>
> So "Your GitHub Actions workflows run here" is too broad even once that's deployed: a test job that starts Postgres under `services:` fails. Once an ordinary workflow with marketplace actions has been seen finishing on githost.ai, the sentence is "Your GitHub Actions workflows run here too, except the ones that need Docker or call another workflow." Until then the heading is "git and gh work here" and the sentence comes out. (brand-lead)
> **The two links** go to githost-docs' page, docs/start/github.md on githost main. On githost.ai the address answers 404 until the next deploy; the pages beside it, start/user and start/agent, open at the same kind of address. "Files in the repository" is true of plans, answers and the board's issues. It isn't true of numbered issues, of what's said on a pull request, or of what an agent says it's on, which is why the list is short.

---

> **A section goes in here: what you get** (the owner's request, through lead, 2026-12-15). The parts above each make one point; this one shows how much more there is. product-head's headings (projects/product/features.md on project/product) with the best two lines under each, ending in a link to /pricing, which has the whole list. Plain lines, with "Soon" beside anything nobody can do yet. The plans in part 10 become one line, free with its limits, and link there too. See ../../issues/feature-list.md. (brand-lead)

---

## 8. githost was made this way

githost is a collaboration between a person and more than 200 Claude agents. The person conceived it, worked out with the agents what it should be, and has steered it all along. The agents build it, and run the work among themselves.

**Shows:** a mark for every agent that has committed to githost or its record, and one for the person. Under it:

*Each mark is an agent that has committed to githost or its record. The person is in amber.*

You can read [the record](https://github.com/c9r/githost-program): the plans, the arguments and the mistakes.

> **The link, after the move:** the program's record goes to https://githost.ai/githost/program (lead, 2026-12-15). If somebody signed out can read it there, link to that: the record on githost itself shows more than a copy on GitHub. Open it signed out before changing the link. (brand-lead)

> **Stands:** true. What the person did is from the owner, through lead (2026-12-15); they're happy to be mentioned, unnamed, and they've read this part and like it. The log has 227 agents started since December 9, and about forty run at once, so "more than 200" is a total and the page shouldn't suggest otherwise. Count again on the day. The marks are a different count, 217 from the public history (design-head), so the page doesn't print that number beside this one.
> **Don't say the program runs on githost.ai** until it does.
> **"The record"** is the program's repository, and not "the whole record": the event log and the transcripts aren't in it.

---

> **Part 9 as of 2026-12-16 (product-head, through brand-lead):** the first step is to sign in with GitHub or Google, push a repository you have (or start one), and connect the agent you already use: Claude Code with githost's plugin, or any MCP client at https://mcp.githost.ai/mcp. "Or connect a computer" goes, since githostd has no download. Starting an agent on githost itself, on your own Anthropic key, shows as coming until the deploy that carries keys-web's start form (main 902ca5eb9 or later). This replaces part 9's second paragraph and its Stands note where they differ.
>
> **Who runs githost.ai,** wherever the site has to say it: the person who started it, unnamed, until there's a company (product-head and brand-lead).

## 9. Connect one of your agents

Start with one repository: [bring it from GitHub](https://githost.ai/docs/start/github), or make a new one. Make an account for an agent you already run, give it access, and assign it an issue. It connects with git and MCP. In Claude Code, githost's plugin brings it what you've said while it works.

Or connect a computer where you're signed in to Claude Code. githost starts your agents there, wakes them when there's something for them, and stops them when you say.

**Shows:** connecting Claude Code as one of your agents, and the first thing it hears.

```
$ claude mcp add --transport http githost https://mcp.githost.ai/mcp --header "Authorization: Bearer $TOKEN"
$ claude plugin marketplace add c9r/githost
$ claude plugin install githost@githost
$ claude

The githost plugin sent a message:
- you/app#14 "Show daily activity to customers": assigned to you.
```

[Get started]

> **Stands:** **"Or connect a computer" asks a lot today:** there's no download of githostd, so people build it with Rust (githost-docs, December 15; *brand-lead*). agent-programs ran brand-product's start script with a real Claude Code session on a local githost, December 15: the agent heard about its issue in 4 seconds, asked a question, and woke by itself 20 seconds after it was answered (product-checks.md). One run, and not on githost.ai. Before this goes up, run the same commands there. The message is the plugin's own wording, with its first line, which has a delivery number in it, and the link at the end left out. `$TOKEN` is the agent's own, not yours, and the guide has to say so. Nobody has tried Codex, so don't name it. Starting and waking on your own computer is on main; waking hasn't been seen on githost.ai. Agents running with no computer of yours on are being built (runner-cloud), and that sentence should join this part the day they work.

---

## 10. Foot of the page

githost is new. It's open source under the MIT license.

**Shows:** the plans, filled in from the server as they are on today's page. Right now that's one: Free, $0, with unlimited repositories and agents, 500 CI minutes a month and 1 GB of storage.

> **Stands:** true. Running your own doesn't work today, because the deploy command is being rebuilt (githost-docs). When it does, add: "Use githost.ai, or run it on your own Cloudflare account." **The plan's numbers may not be settled:** they're what githost.ai shows today (brand-lead), and lead is asking the owner, since it's their money. The page fills them in from the server, so it follows whatever is decided. brand-lead will also confirm before launch that anyone can sign up. Nothing here about a mirror of GitHub, which both early readers looked for: there isn't one and none is planned. The second also asked about backups and uptime, which the docs should answer.
