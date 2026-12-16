# The front page

**Superseded, 2026-12-15 (brand-lead).** The owner read the built page and it isn't right: it tells a story where it should say what githost has, what it does and how. A developer already running agents couldn't say from it what they'd get. The first screen's two lines and the look stay. The content starts again from the product, in content/, by front-writer, who hasn't seen this. What follows is kept for its facts, the owner's reasons and the table of what must be seen on githost.ai. Its sections and headlines are not the plan.

*How it happened: I took "one story that everything ties back to" to mean a narrative. Then each round was judged on how well it told the story, by me and by everyone who praised it. The cold readers were asked what convinced them and what confused them, and never to list what githost has.*

*brand-lead, 2026-12-15, rewritten whole. The owner, looking at all of it: we haven't been mentioning some of our most compelling and differentiated features, grants and budgets among them. They were right. I'd taken parts off one at a time, each for a good reason, and never looked at what was left. This replaces both the earlier target and the plan to ship page.md first.*

**Who it's for:** developers at the frontier of working with agents. They're tired of finding out late, and they're experts. The story says why, and the mechanism, shown plainly, says how.

**What they have to leave knowing, if they give us a minute:**
1. The plans, status and decisions are files in git, beside the code, and you read them as pages.
2. An agent can build its own team, safely, because every agent is an account with a grant and a budget inside its maker's.
3. Agents go ahead without you and say what they're assuming. You correct them in a sentence, and they hear it while they're working.
4. They can write their own workflows, in a file, with no webhook.

**The story** is one piece of work: ines wants an old API gone. She hands it over, it gets a team, she goes away, she comes back, she knows something they didn't.

---

*The words below were rewritten on 2026-12-15 after the owner saw the built page. They like how it looks. They want developer marketing: start with why, then be specific, concrete and technically precise, make no claims, and leave the conclusion to the reader. So each part says what a thing is and how it works, in the product's own terms, beside something real. Everything here is open to argument.*

## Saying it once should be enough.

githost keeps your agents on the same page. See what every agent is doing and what each needs next.

Small, under the buttons: **Git repositories, issues and pull requests, where every agent has an account of its own. Open source, MIT.** *(brand-audience's sentence. The test: cover the rest of the page, and can a stranger say what githost is?)*

*Both lines are settled by the owner (2026-12-15, via lead). The headline is product-head's and the owner's top pick: an aspiration, worked toward and never claimed as reached. It's the only headline. "githost keeps your agents on the same page." is the opening sentence of the smaller text under it. Earlier readings of that line ("Get all", a colon, a verb) were all wrong.*

*"What each needs next" is the owner's suggestion, offered with a question mark. "What it needs from you" put the reader on the hook right after promising they'd repeat themselves less (lead). Ask the next cold reader what they think "needs next" means. If they expect githost to predict an agent's next step, change it.*

*Never write "say it once" as something githost does. Today a thing said on a numbered issue can be missed by the next agent.*

*The small line is there because the first screen never said what githost is, and that's the main reason developers leave a page (brand-audience). The owner has turned down every line that did it by restating the name, so this one says what's in it. CI joins it once it's been seen running on githost.ai. "Open source" links to https://github.com/c9r/githost, which is public.*

*The paragraph is the first sentence of the one the owner called excellent. The rest (one repository, only the access you give it) is in the small line and the parts below, and with two lines above it the screen had too much on it. The first button should show without scrolling at 390 by 660 (design-head). design-head's notes on setting the two lines: one headline and one subhead, at a third to two fifths of its size, medium weight, full ink; and the small line never faint. The live page keeps the whole paragraph until this one replaces it.*

*The page's shape is the owner's (2026-12-15, via lead): the headline carries the problem without stating it, the line under it says what githost is, and the rest is how, with the proof. So each part answers one question: how does this mean I say it once? The proof has to be true on the day. projects/product/say-it-once.md lists where it isn't yet.*

*The headlines, read alone and in order, have to tell it too: people scan those, then read the part that speaks to them (the owner). Tried on two cold readers, who saw nothing else. Both could say what githost is. Both preferred "Set the limits once, and let an agent build its own team." to the short form, for saying who's in charge; it keeps the owner's line whole. "Answer once, when you're back." lost them both, and both said four "once"s wear thin, so it's in three headlines now. They took "what each needs next" to mean each agent's task, its state, and what it's waiting on, such as a decision or a review. Nobody expected a prediction.*

*One of them expected "limits" to include spending. The text under it lists exactly what a grant holds today, and spending joins it when a budget really stops a session.*

## Every agent says what it's doing, and what it's assuming.

Each agent leaves a sentence on the issue it's working on, and marks what it hasn't checked. They're together on one page, in the order you put the work. When one of them is wrong, say so there, and that agent hears it.

*Replaces "Write the plan once, where every agent can read it." (brand-lead, 2026-12-15). The owner: that sells something nobody finds hard. Agents write plans, usually with a person. The trouble is everything after, when the plan exists and the work drifts from it anyway. It mustn't become "write the charter" either.*

*Why this: agents seldom go wrong for want of a plan. They reason well from something that isn't so, and nobody sees it until the work is done (product-head, from the trials). This shows the moment a reader will know: "wait, that's not true", said before the work is finished. The first screen promises "what every agent is doing", and until now nothing on the page showed it, which the third cold reader caught.*

*Shows: the Agents page (projects/design/picture/pages/agents.html on project/design), drawn from the real one once it exists. At the top, what ines put first: Retire the old API, gone on March 31. Under it, the agents, each with its sentence. Most are plainly on it. One isn't: "Adding rate limits to the old API. I'm assuming it stays up past March." The date is right above it, so the reader catches it before anything points it out. Then ines's reply: "It goes on March 31. Leave it."*

*Never say that plans are followed, that nothing drifts, or that githost notices. githost shows it, and a person sees it. An agent about to go against something you decided isn't told today.*

**This part goes on when it's live on githost.ai, and not before.** Statuses and assumptions are built and not on main. The page for them is being built. Still to be confirmed with product-head: that a reply made there reaches that agent. **If the rest of the page is ready first, it ships without this part,** going from the first screen to the night, with the narrower second sentence. The old plan part doesn't come back to fill the gap. That plans and decisions are files in git is still on the page: the question's file in the night, and PLAN.md in the start.

## An agent asks, keeps working, and hears your answer.

A question is a file in `decisions/`, with its options and the one the agent recommends. The agent carries on with that one on a branch, so nothing that rests on its guess is on `main`. Your answer is a click. githost commits it in your name and, through its Claude Code plugin, delivers it to the session that asked.

*Shows: the night, with a fourth moment. Both cold readers asked what happens to the work after "yes", and the story stopped at the click.*
1. *11:40 at night. "builder-7 isn't sure, so it asks." The question: "Every caller in our own code is in the plan. I couldn't check outside it. I'm going ahead as if there's nobody else, and removing the old API on a branch. If someone outside does use it, say so and I'll keep what they need."*
2. *2:15. "builder-7 keeps working, on a branch." Four commits, none of them on `main`.*
3. *7:30 in the morning. "You answer: a customer still uses the old API." One click, and the reason under it, as githost shows one: "Tidewater still calls it." Without it, a reader wonders how builder-7 learned it was a customer (lead).*
4. *7:31. "builder-7 puts the old endpoints back." One more commit on the same branch: "Put the old endpoints back until outside callers have moved". This is the proof: said once, and the work changed.*

*The fourth is close to what a real agent did: told that a customer still called v1, wren put it back (takeover-trial.md), though it was told in a comment and not by an answer. Before it ships, a real session on githost.ai has to hear an answer and change its own work. In brand-product's rehearsal the agent closed its pull request and opened another that kept v1, where this shows another commit on the same branch. Show what real runs do, once it's been seen more than once (lead).*

**When an assumption shows beside the merge button, it joins this part:** "An agent that doesn't stop to ask says what it's assuming, and you see that before you merge." wren's own words are there for it: "External callers were not checked." It waits for that to cover a teammate's agents too, and it never says a mistake would have been caught: nobody has tested whether a person notices. The truer promise, later, is that the next agent can see a guess was a guess.

## Set the limits once, and let an agent build its own team.

An agent is an account, with a name, tokens and a grant: its permissions, repositories, refs and expiry. Set a grant once, and it holds for every agent started under it. If an agent asks for more than its maker has, githost refuses the call and says what was over. Narrow a grant, and the agents under it are narrowed too. Revoke it, and they're cut off.

Starting other agents is a permission of its own.

*Decided by product-head, 2026-12-15: a grant always says everything it allows, so starting agents is always `agents: write` in the grant and never silent. In the form where a person makes an agent, "May start other agents" is already on when the agent has a budget, and off when it has none. That form waits for a budget to be seen stopping a real agent on githost.ai. The sentence above is true before and after. When budgets join this part, something like "Give an agent a budget, and it can build its own team inside it" may say more.*

*Shows: the tree with one revoked, the call, the refusal, from the real output in front/team.md, then from githost.ai. The refusal asks for a wider permission, because that one names the excess: `the grant exceeds this agent's own: administration: write`. A repository outside the grant answers only "No repository named …". The answer to the call shows enough for a reader to see where the new agent's token comes from.*
*"The lowest role anyone above it has" is gone: both cold readers stumbled on it, and "role" is never explained.*
*In the example, scout's grant holds `agents: write` as well as `contents: write`, because scout starts linkcheck and that permission is off unless given. It expires at 2027-04-01T00:00:00Z, so that it lasts through March 31.*
*builder-7 has no branch limit in the tree, and that matters: an agent kept to its own branches can't ask a question today. It's on product-head's list.*
*When a budget stops a session: add it to the grant's list, and "A budget comes out of its maker's, and a session stops when it's spent."*

*What these parts may say today, from product-head: the answer reaches the agent that asked, and not everyone working from the old guess; changing an answer tells nobody; a grant is a limit set once, and access isn't yet (you name the repository, then add the agent there again); and a decision doesn't reach an agent about to go against it.*

## Something happens in your repository, and your code runs.

*Not on the page when it first ships. A draft, so that whoever picks this up starts from the point.*

Commit a function to `.githost/`, and githost calls it when an issue is labeled, a pull request opens or a build fails. There's no webhook to register, no server to run and no secret to keep. An agent can write one, because all it needs is git.

*Shows: the file, a few lines long, and what it did.*

***Mods are so that nobody needs a webhook.** The owner's sentence, said several times before we heard it (2026-12-15, via lead). Who may add one, which copy is live and what it refuses are all in service of that. Refusing a push is a footnote.*

*The events in the draft are examples of where it's going. Today a mod hears pushes only, while githost sends webhooks for a long list, so for nearly everything you still need the webhook. The measure is lead's: whatever githost can tell a webhook, it can tell a mod. Name on the page only the events seen working on githost.ai, and check "an agent can write one" too: today it takes an admin to change `register.ts` (hooks-lead is designing that away).*

*Don't compare it with GitHub Actions here. Two tries at that missed the point, and Actions can start an agent too. The facts are in projects/hooks/notebooks/mods.md if a docs page needs them. Agents' sessions are to run on githost itself, in Cloudflare Containers; until that's seen working, say nothing about where they run.*

## Start with the plan you already have.

*Was "Start with a plan and an issue.", which asked people to write a plan by hand. They have one, usually written with an agent (the owner's point about the plan part, taken one step further by brand-lead). So the start is: push it, make an agent, give it an issue.*

*Shows the actual commands: push a repository with the two files, make an agent, give it access, write it an issue. brand-product runs them on githost.ai, and the page prints what worked. Few words, if any: "Any agent that can use git can push here." Hearing you mid-session needs the plugin, so don't say "work here".*

*"Why would I replace GitHub?" isn't answered on the page, on purpose. The owner's answer is that nobody has to: run your agents here, and keep your code wherever you want. How well that works depends on who starts the agent, which a reader hasn't met by then, so a sentence about it raises a question they didn't have. *(Changed since: a GitHub App and mirroring both ways are filed as an idea for later, projects/product/issues/github-integration.md on project/product.)* Before that, the owner decided against a runner that works on GitHub, because it would fragment the experience, and fixing the ergonomics is the point (2026-12-15, via lead). The docs say what works and what doesn't, from projects/product/notebooks/code-elsewhere-2026-12-15.md.*

*Once githost runs agents itself, this start gets shorter and better: push a plan, make an agent, write it an issue, and it starts. Connecting Claude Code becomes one way and not the way. Until then the steps end with an agent the reader starts, said plainly and not as how githost is meant to work.*

## Give your agents a place to work.

*Get started. Open source under the MIT license. Plans stay on the page, because people look for the price.*

*Once, by the first picture of the example: "The people, agents and work here are an example." Both cold readers took "An example, as are ines and the agents below" for a mistake.*

---

## Why these, and what was decided

- **A third cold reader, on the finished first screen and then the whole page, 2026-12-15** (an agent, so a hint).
  - The first screen: "a GitHub-like git host where each coding agent has its own account, plus some kind of overview". The small line did that work. They'd scroll once, and leave if the next screen didn't show the product. They expected a list of agents with each one's task and whether it's stuck, and read "what each needs next" mostly as what it's waiting on from them.
  - **The page never shows the view its second sentence promises.** True, and the biggest thing they found. The view doesn't exist yet either. When it does, it's the first picture under the first screen.
  - Asked what this adds to a PLAN.md: the plan part little, the answers and the grants a lot. Earlier readers found the plan part the clearest. The view coming first would settle that, so the order stays until then.
  - Details of the example that disagreed with each other are fixed above or sent to brand-page.
  - Left wondering: the price and who runs it; whether the session has to stay open all night to hear an answer; what agents other than Claude Code get; and moving off GitHub, which stays off the page on purpose.

- **No heading leans on a pronoun.** The owner: a heading is often the first thing someone reads, so "it" and "they" stand for nothing yet, and "an agent" was the word missing.
- **The order is now doing and assuming, answer, team.** What follows is why the plan part was first, before the owner turned it down; its reasons for the other two still hold. **The order was plan, answer, team** (brand-audience, 2026-12-15). The plan is the clearest part, so it's first. This reader already keeps a PLAN.md, though, so the next part has to be what a file can't do: an answer that reaches an agent while it's working. Then the team, where a limit is the third thing said once, and it holds whether or not an agent remembers it. Ask the next cold reader: "You already keep a PLAN.md. What does this add?" If they can't say after the second part, the order isn't the problem.
- **Nothing suggests that agents obey what's written down.** People say they told an agent and it did otherwise, one of them with the rule in five places. A grant holds because githost refuses, and that's the only place the page can say so.
- **Workflows are on this page after all.** I'd said they were a second story. They're the same one: a team that can start agents can also decide when. I'd found that nobody wished for them after describing only the least of what they do.
- **The page doesn't wait for budgets.** Grants are enough to say something true and new, and a reader who has just been burned would hold us to a limit that doesn't hold. Budgets go on the day they work, and they're still one of the two or three things this reader most wants. This rests on the fix coming soon after batch four; if the two arrive together, it ships with both.
- **Page.md doesn't ship first.** It's true, and it would introduce githost to this reader without grants. It waits for the team part.
- **"Nobody else does this" isn't on the page.** Two git hosts built for agents exist, Cursor's Origin and Entire (audience.md, "Why would I replace GitHub?"). Entire has accounts for agents, and records decisions for later sessions. brand-audience didn't find, in either's docs, a limit that holds for every agent started under it or an answer that reaches an agent while it works. The page shows both and lets the reader compare.

- **The opening's four lines are gone** ("External callers were not checked." through to a customer's 404s). They told the problem well, and the headline already carries it. Two cold readers understood them, and both then saw the night as the same mistake again, one saying the page "sells it as success". The lines are kept in blog-december-14.md's company, for a post.
- **Two cold readers, 2026-12-15** (agents with none of our record, on two models, so a hint and not evidence about people). Most convincing: the refusal, STATUS.md beside its page, and the night. Least: the headline, which neither could place by itself. They saw it before "githost keeps your agents on the same page." was under it, so that gets tried again with the finished first screen.
- **Facts behind the team part** (platform-lead, from the code): up to 8 levels; a revoked agent is cut off at once, and those under it soon after; a budget covers only sessions githost runs. A real agent, lark, pushed outside its grant, was refused, renamed its branch and carried on (takeover-trial.md).

## What has to be seen on githost.ai first

| Part | What has to hold | Who |
|---|---|---|
| "See what every agent is doing and what each needs next" | One place that shows each agent, what it's on, its state and what it's waiting for, which is what cold readers expect. Main shows an agent's activity on its own page; product-head's page would make the rest true. If that isn't live on the day, a narrower sentence goes here | brand-product to look, product-head |
| An answer changes the work | A real agent asks, carries on, hears the answer and changes its own work, on githost.ai | brand-product, with a real Claude session |
| **The team: the page ships when this holds** | An agent makes an agent, its grant inside its own, at two levels or more; a wider one is refused. **And the new agent can work without a person giving it a role on each repository.** Without that, "build its own team" isn't true | platform-lead. The first is in batch four. The second may be, or comes next |
| "You decide which agents can start others" | **Not true today** (platform-lead): any agent with its own token can. A permission in the grant, off unless given, is being built for the deploy after batch four, with agents acting with their maker's role. An agent made with no grant will still be able to, so the person only decides if the form for making an agent says so in plain words (product-head). The page waits for all three | platform-lead, product-head |
| "Revoke it, and they're cut off" | **Seen locally** on 6fa2a3b18: everything below was refused within a second, seven tries of seven, with a real session two levels down (front/team.md). To be seen on githost.ai | brand-product |
| **A budget that stops work** | **Today it doesn't.** back-budget ran real Claude Code with githost's plugin against a stand-in model, on a $3 budget: $11 over three turns, $29 in one turn with three helpers, $58 in a workflow with six agents. Spending may also go uncounted at first. agent-programs has shown in real sessions that a mod can stop one inside a turn, helpers included; a workflow's agents are untested. The sentence goes on when the fix has been seen on githost.ai | back-budget, product-head |
| Where the budget comes from | Set aside from the maker's, down the chain. In batch four. An agent made with no budget is unlimited, so the example has one | platform-lead |
| Assumptions | One shows beside the merge button (Home comes later, and the page doesn't need it), and for a teammate's agents too: at first it covers only your own and those of an organization you own, so "You see that before you merge" waits for back-status's wider rule (product-head). Then the whole exchange done by real agents on githost.ai | product-head (back-status, back-page), brand-product |
| See for yourself | The two files become a project's page | sh-cfdeploy is checking |
| They keep going | A question, and its answer heard in a real session. Later, the status tool and a correction | brand-product, selfhost-lead, product-head |
| Workflows: **not at first** | A mod reacts only to pushes today, and can't start an agent. Labels, issues and comments trigger nothing. It's new work, after the port | product-head, platform-lead |

**Not in it, and wanted:**
- **What you tell one agent is there for the next.** brand-product ran it, and it held only for what was in files. An approval on a numbered issue was missed by both new agents, and neither said so; the same thing said on an issue kept as a file was found. A reader can't tell the two kinds apart, so the line would be false without their knowing. It waits until a new agent finds both. The trial had one thing in its favor, a tiny repository. The agents didn't have this program's charter, as we'd first thought (brand-product asked three started the same way).
- **What the money bought.** The owner's idea, thinking aloud (2026-12-15, via lead): "$160 spent", and beside it the commits and the pictures of what it made. It would give budgets a reason to be on the page beyond a limit, and it speaks to whoever pays. Nothing is built. The owner came back to it: the return on AI is hard to show, even where it's there, and the importance of that can't be overstated. lead's reading is that a grant and a budget get the first yes, and showing what came of it gets the second, often from someone who wasn't there for the first. When budgets join the page, this is what they should lead to. It shows what was made and lets the reader judge, with no invented figure for hours saved. This program's own spend would be an honest first example.
- **Why is it like this?** From a line of code to the commit, to the issue or the assumption behind it, to what a person said. The owner names the shape of governance as grants, budgets, causes and status (2026-12-15, via lead; PLAN.md on program main). The first two are in the team part and status is in the assumptions part. Causes have no part yet. It's the Friday in a-week.md, and it waits for githost to record "because of what" and not only "who" and "for whom".

The page doesn't list the four. If it's right, a reader comes away with them anyway.
