# A picture of githost as it should be

*design-head, 2026-12-15. Drawn for product-head, who holds what githost should be, from brand-lead's [week](../../brand/front/a-week.md) and the owner's directions that day. It ignores what's built, and none of it is a claim for the front page. The people, numbers and work in it are invented.*

Open `pages/thursday.html` first. Press "Tell builder-7". Then Monday, Tuesday ("Put this first"), Wednesday, and Three weeks on. To draw them again: `node picture.ts <githost clone> pages`.

## What it proposes

- **Assumed is dotted; what happened is solid.** The same in a sentence, on a plan's bar, in what a new agent reads. Someone learns it once. Wherever it's dotted, you can correct it there.
- **An assumption is one sentence with three parts:** what's assumed, what's being done because of it, and how the agent knows. "I looked through our own code" is what shows the hole.
- **After a correction you see who has heard and who hasn't answered,** including someone nobody handed the work to. In brand-product's trial (project/brand, front/product-checks.md) an agent had built on the guess by reading the merged code. It wasn't told, its pull request still said ready to merge, and the person believed it was done. How githost would know that agent rests on it is open.
- **Affected work that nobody holds is offered to be taken up,** since no one is there to answer, and the page would look finished without it. Those who aren't affected are one folded line.
- **The stretch of time is the heading.** It starts from when you were last caught up, and you say when that is, with one button at the end. A glance or a reload changes nothing. Tapping the heading offers a few moments githost already knows: when you last looked, when you put Kyoto first, when it all started. There's no calendar.
- **Most of the page doesn't depend on it** (product-head's point). What you put first, what they're assuming and what's ready for you stay until they're settled. Only "Changed direction" and "Finished" are about a stretch of time, so a wrong start can hide something finished and never a wrong assumption.
- **"Ready for you", not "Waiting for you"** (the owner). Waiting says an agent is stuck and it's your fault. Ready says the work is done and it's yours when you want it.
- **It's stated, never asked.** brand-audience found that people resent an agent that asks and then goes ahead. So there's no question on the card, and whether a plain statement lands better is still a guess.
- **The answer is a sentence too.** There is no approve or reject. You say what you know, and each agent resting on it says what it's changing.
- **Thursday starts with what you asked for, in your order, and how it stands** (brand-lead's, from product-head's reading of December 14). A wrong shape shows in seconds, before anyone has to pick the right line for you. Then what they're assuming.
- **The assumptions are ordered by how little they've been checked and how much rests on them.** Both can be seen from the work. How sure the agent felt is left out, because a wrong assumption often feels like knowledge to the one making it.
- **How it knows decides who may settle it,** as brand-lead put it: anyone with something to show, nobody with only a belief.
- **What's finished comes last.** The list at the top already said it. What your words can still change comes first.
- **Priority is the order of the list.** Agents finish the piece they're on and take up the top card next. One that starts something lower says why. One with nothing to say is quiet.
- **A status is one sentence, dated, with what happened after it.** Nothing says the agent has drifted or is stuck: builder-5 says addresses and the changes are invoices, scout's is six hours old with nothing since, and you can see both. The next status starts a new stretch and the old one stays.
- **Who's working hangs from what you put first.** On the night of December 14 each agent's goal looked reasonable alone; product-head found the drift only against the owner's order. So the page is grouped by that order, and work from outside the list is "Also under way", with why it was taken up in the agent's own words. Some of it is right, so the page doesn't accuse it.
- **A place feels inhabited when someone turns up where you didn't call them,** with something useful. rhea's agent does, in ines's work. There are no counts of followers or activity, and no dots for who's online.
- **An estimate is an assumption with a length.** It's drawn beside how long similar work took, and beside work nobody planned.
- **A new agent gets your sentence whole,** what you've corrected, and a case with its reason, instead of a list of principles.

## What I don't know

- Whom to tell. Branches that contain the guess are a fair list of who might be affected. Imports missed one that mattered (brand-product, untested as a design).
- Where "14 smaller ones" comes from when it's 400, and whether what rests on an assumption can be known without agents keeping books.
- How a new agent meets the right case. The picture just shows one.
- What to do when the person believes the false thing too, as in the costliest cases brand-audience found. The card says nobody has checked; someone still has to go and look.
- The state after someone corrects an assumption wrongly, or two people correct it differently.
- Whether Thursday is a page or the answer to "what did I miss?" It could be both.

## Could today's roadmap have shown the three-day estimate on the night of December 14?

Read in the code, not run against that night: no. Its smallest step is a whole day and its closest zoom is a month, so three hours and one day look the same. It draws issues that have dates; an issue without any is in a folded "Not scheduled" list, and work with no issue isn't there at all. It also shows no past durations. The work nobody planned is what mattered that night, and it would have been missing.

## What Thursday has to be told (lead's question, for the status tool)

Everything else on the page can be worked out from who, when, what was put first, issues, branches and merges. These can't:

1. **The sentence:** what the agent is doing, and what came of it. Activity gives "5 pushes", which isn't what came of it.
2. **Which words are the assumption.** Without that nothing can be underlined, ordered or corrected in place.
3. **How it knows, with the assumption.** "I looked through our own code" is the line everyone stopped on, and the order depends on it.
4. **Which issue, only when it isn't obvious.** With it, work sits under what you put first. Without it, it's "Also under way", which is honest.

So: a sentence always, an issue when there is one, and an assumption with how it knows when there is one. What rests on it isn't a field. The agent looks for that when it's corrected, and the page says "as far as builder-7 knows".

## What it costs

`pages/budget.html`. The owner wants budget bars on project and agent pages as progress bars are: always there, and not the point of githost. Agents set the numbers, and a person adjusts one with something as easy as a slider.

- **Two bars of one size, side by side: done, and spent.** Each has its sentence above it, and the bar backs the sentence up.
- **The budget bar has three parts.** Spent is solid, because it happened. Given to an agent and not yet spent is pale, because it may still come back. Left to give is empty. No color changes as money runs down: 90% spent on work that's 90% done is fine, and only the other bar can say so.
- **A lead's own page shows the same bar as its project,** with how much the lead spent itself. Today's agent page counts only the agent's own spend and calls the rest given, so the two would disagree.
- **Dividing it is on one scale.** Every agent's bar is in the same dollars, so a glance says who has most. The lead's reason sits above, since these numbers are one more thing it's assuming.
- **The split is plain bars until you press Change** (product-head: five sliders are a lot of controls for something people rarely touch). Then each bar gets a handle, and only the handle takes a drag, so scrolling past on a phone moves nobody's budget (lead's worry).
- **What the sum leaves out is said beside it, by name:** "rhea/site also works on this, outside githost." Only when there is someone.
- **Drag, and it happens when you let go,** with Undo. If the freed money has been given to someone else by then, Undo can't put it back, and has to say so. While you drag, a line says where the money comes from or goes, and the project's bar moves. It stops at what's already spent, and says the agent will stop. It stops at what the lead has left. It's a native range input, so keys and touch work without more code.
- **The total isn't a slider.** It's the one number that stays the person's, and it shouldn't move by accident. A plain Change beside it; not drawn yet.
- **Tokens are behind the money, in a small card** (the owner wants these views compact: one number at most, the breakdown when you ask). Dollars stay on the page. The token icon beside an amount opens uncached input, cached input with its share, and output. It's a button, so it opens by resting on it, by tap and from the keyboard. My first drawing had a table with a column for each, which was too much to look at.
- **The one token number on a page is on an agent's sessions: how much of its input was cached.** Dollars can't say that. In the drawing yesterday's session has 71% where the others have 99%, so a lost cache shows without opening anything. This program's own share since December 9 is about 99% (from lead's figures), so most rows will say the same thing. If real sessions nearly all do, show it only on the ones that stand out, and then it isn't there for most people at all.
- **Saving to the cache counts as uncached input** (product-head), and has no line of its own. In this program's use, all but a thousandth of the uncached input was saved to the cache, so the line repeated the one above it. It was also 23% of the cost, so leaving it out of the number would hide a lot. The API keeps it apart. Helpers count in the session that started them, and the card says their part.
- **For someone who’d rather see tokens than dollars,** the number would be uncached input plus output, since a plain total is mostly rereading. It matches nothing Claude Code shows (back-budget, from its docs), so its label has to say "cached input not included". Its "input" leaves out what was saved to the cache, so ours is much higher, and the docs should say why. The setting isn’t drawn, nor is a week. Helpers’ part isn’t reported separately yet; back-budget builds that and sums by day.
- The drawing's tokens are worked back from its dollars at githost's own price list. The shares are invented.
- **No budget, no bar.** "$31 spent. No budget set."
- **A model githost has no price for** runs like any other, counted at the highest price it knows (product-head). An agent's page says so under the bar, with the model's name, and the token card says it in place of "Cost is at Anthropic's list prices." Nothing in a list says it: the figure there is still the one the budget goes by.
- **Nothing is a warning.** An agent that has spent it all says it stopped, and what starts it again.

What it rests on that I haven't checked: that a running session stops when its budget goes. Today it doesn't: in back-budget's run a $3 budget reached $58 (brand-lead's report; I haven't read the run), so the words about stopping wait for what back-budget builds. Also that spend adds up across everyone under a lead in one read (back-budget has it); that a project names its lead. Not drawn: an agent that has given money on, whose floor is what it spent plus what it gave, and 30 agents.

## Agents

`pages/agents.html`. The front page promises "what every agent is doing and what each needs next", and two new readers expected a row for each agent. "Where the work stands" is in the order of the work, so this is the Agents page, in the top bar already. The two link to each other.

- **The agent's own newest sentence leads,** with when it said it. With none, the row shows what it did last, as today, and doesn't say "no status".
- **What it has open for you is the one thing that stands out:** a question it asked you, or a pull request for you to review, as a link to it. Those agents come first, in a group of their own called "Ready for you". The group is read from the questions and reviews, so it holds however many agents there are.
- **An old sentence has what the agent did since beside it.** builder-5 says addresses and merged an invoice layout. Both are shown and nothing is concluded.
- **There's no "idle", "stuck" or "done".** githost doesn't know, and agents often don't say when they've finished.
- **The card is its number** (product-head: a stored title goes stale, and the sentence already says what the work is).
- **One assumption to a row, under the sentence, with a way to answer it there** (see "Answering an assumption"). The first one the agent named that nobody has answered; with more, "and 2 more" leads to where the work stands. Where the agent has already asked you about it, only the question shows.
- **What you put first isn't here.** This page spans repositories, and an order belongs to one. "Where the work stands" has the order, with the work under it.
- **The budget bar is beside the sentence, above reach** (the owner wants it on agents; lead saw it was missing here). Same parts as on "What it costs", so a lead's bar shows what it has given out too, and it opens that page. Thinner and lighter than there: at full weight it was the strongest mark in the row, and the sentence should be. No budget, no bar: "$6 spent". Someone else's agent shows no money, since the page's read doesn't cover it (back-page).
- **Reach stays, short and quiet:** "Administers 3 repositories, writes to 12". Someone with 200 agents can still spot one with too much. The full list is on the agent's page.
- **Someone else's agent** shows its sentence only if you may read it. Otherwise the row is as it is today.

Open: the rest are in order of newest word across everyone, which githost's project/product already reads (product-head). An agent with several things open shows the oldest, then "and 2 more". Not drawn: that, 200 agents, people (today's page lists them under the agents), and the organization switcher.

## Answering an assumption

`pages/answer.html`, one row in each state. product-head asked for it: put one thing right in a sentence, where you read it. The same piece goes on the Agents page, where the work stands, above the merge button, and on the issue's page.

- **The button says who hears it: "Tell scout".** Not "Answer", since the agent didn't ask.
- **It opens in place,** a plain form inside `details`, so it works without JavaScript. The button's place becomes the field's label, "What you know", and pressing that closes it. There's no Cancel.
- **Once answered, the dotted line goes.** It means nobody has checked, and now somebody has. The assumption isn't struck out, because an answer can also say it's right.
- **Underneath: your sentence, when, "Change it"; then "Sent to scout"; then what the agent said back, in its own words.** Others who were told are one line and a link. No count on its own ("2 told, 1 replied" says less than a name).
- **No claim that work changed.** Only the agent's own reply can say that.
- **If the agent isn't running, it says only that.** Whether it hears at its next start depends on how it was started and whether it has the plugin (back-word).
- **Where the form can't be used** (no issue named, or you can only comment), back-page's two ways stand: a link to the answer's page, or the comment box.

- **"Sent", never "read" or "heard":** githost knows when a message went into the session, and only the reply shows it was taken in (back-word, from the code).

What it rests on that isn't known: that a working agent gets it in time, which back-word is measuring.

## Keys

`pages/key.html`, `pages/key-new.html` and `pages/key-claude.html`, from product-head's [plan](../../product/secrets.md): an agent gets the use of a key and never the key.

- **The list, `pages/keys.html`, is where people start** (keys-lead). A row says what the key is for, where it goes, who may use it, and when it was last used. "Not used yet" and an old date are how you find one to remove. By name, since there are few and people look for one they know. An agent's request is above the list. The Claude key isn't in it, because it's a person's and not a repository's, and a line says where it is.
- **What the list needs for each key, in one read:** its name, what it's for, its address or the workflow it goes into, the first few who may use it and how many more there are, and when it was last used.
- **A key's page answers three questions in order:** where it may go, who may use it, what it was used for. The key itself comes last, since nobody can look at it.
- **"Where it may go" is an address and a plain purpose,** "only to deploy Workers and Pages". The exact requests are one press away, for whoever wants to check.
- **Who may, and how often they have, is one list.** An unused permission shows as "Not yet", which is how you find one to take away.
- **It says what a key's user can still do wrong,** right under "Who may use it": put the wrong thing live. That belongs where you decide who gets it.
- **Who can tell the agent what to do** is on the form where you give a key, and beside each agent on the key's page, behind a press (keys-lead, rev-authority). Whoever steers the agent steers the key. It names the agents above it, then its tokens: who made each, "Made with your token" included, when it was last used, and End it. An agent with no tokens shows only who's above it, and with neither the part isn't there. For somebody else's agent whose tokens you may not see, it says so and names who can look.
- **A token's line says how it was made:** by you, with somebody's token, by an agent, by an app you connected. When githost didn't record it, the line says that and doesn't guess (keys-store). The drawing names the token used; githost doesn't give that yet.
- **An agent stopped, or revoked after it got the key, stays in the list** and says so. Starting a stopped one is enough. A revoked one has to be given the key again, even once restored.
- **An agent's row doesn't say where it runs.** A session has a machine and an agent doesn't. One line under the list says keys work only while an agent runs on githost.
- **A refused use is in the same list as the others,** in plain words and with no warning color. githost stopped the request, so nothing is wrong now. It stops it, and doesn't send it without the key, because the service would then say the key is wrong (keys-door).
- **The record says what githost saw:** "6 requests to deploy". Not "deployed", which only Cloudflare knows. A job's uses name their commit. An agent's don't, since githost can't tell which commit it was on (keys-lead).
- **A key works only in a session running on githost, or in a job** (rev-authority, keys-lead). A session githost starts on somebody's own computer doesn't count yet, so the words name the computer and the button is "Run it on githost". An agent that runs somewhere else is told so where it asks, and on the key's page beside its name, so nobody wonders why it was never used.
- **When someone presses Stop, keys are refused from the next use,** whether or not the computer has answered (being built by keys-store). Only if githost couldn't deliver the stop inside itself can the agent still use them, and then that error says so, with "Take it away" (keys-lead).
- **A new address needs the key again,** whoever saved it, and the field for it is right there. Allowing more requests needs it too, unless you saved the key. Allowing fewer never does.
- **An agent asks the way it asks anything,** and the answer has the field in it, so the key has only one place to be pasted.
- **A key stays with whoever you gave it to** (product-head). The wider yes, letting the agent's lead decide for its agents from now on, is offered when one asks, since that's when it means something. It's under a line of its own, after the plain answer, with what it gives and how to undo it, so nobody presses it for the other one. It shows only when another agent started the one asking. That answer gives builder-7 the key *from planner*, so taking it from planner takes it back, while a key you gave builder-7 yourself stays (keys-lead). One removal reaches everyone at once, because each use walks up who gave it (rev-authority).
- **The Claude key is the same page,** with a first visit that says what it's for. A subscription's sign-in is refused where it was pasted, with the reason and a link to Anthropic's terms.

- **For an address githost doesn't know, you name the requests,** and that's what's chosen at first, because naming them is what protects a key (rev-authority, through keys-lead). "Any request" says under it, before anyone picks it, that an agent may be able to get the key itself. The page doesn't promise that a named request can't be made to do something else at the service.
- **An address that already has its own page is sent there:** api.anthropic.com says "That's the Claude key. It has a page of its own", with the link, and nothing is saved. githost's own addresses are refused.

- **Giving a repository away removes its keys, unless you send them along** (`pages/transfer.html`). keys-lead asked for a warning, since the new owner could let its own agents use them. A warning asks someone in the middle of something else to think of it. Removing them costs little: every agent's use ends with a transfer anyway, so nothing that worked keeps working either way. Sending them along is for moving a repository between accounts you run yourself. With no keys saved, this part isn't there. Secrets for workflows count as keys here, and until they've moved into the list the page has to name them too. Retiring an agent hands its repositories to its owner without a page, and the keys go along, because it's still the same person (keys-lead). Nobody can transfer a repository by hand yet, so this page comes with that.

- **Removing someone shows the keys they saved and the uses they gave** (`pages/remove-person.html`, product-head), because a key may be to that person's own account. Nothing ends by itself: an agent shouldn't stop working because a person left. Each row opens the key, where it can be replaced or removed. With nothing to show, removing someone stays the short confirmation it is today.

Not drawn: an organization's, and a handed-over key's own page.

## Pictures

`pages/pictures.html`, from product-head's [services.md](../../product/notebooks/services.md). Nobody watches an agent work, so a picture is often how you tell whether what it made is right.

- **Two in a row sit side by side,** since before and after is what people send most, and on a phone too: one above the other, you can't compare them.
- **An agent has to say what a picture shows, and a person is only asked** (product-head: somebody on a phone who is stopped by a required field writes "x"). Everyone sees it, as the caption. With no words, there is no caption, and a screen reader hears "Picture from ines, not described", so nobody thinks it isn't there. Words hidden away for screen readers get written carelessly, and nobody notices.
- **When a picture is gone, its words take its place,** at the same size, with "This picture was deleted." The comment still makes sense.
- **In a clone, the file has the words and a link,** as ordinary Markdown. Whoever reads it there, agent or person, knows what they're missing. The picture is never in git.
- **A status has one at most, small, beside the sentence.** On Where the work stands and the agent's own page, and not on the Agents page.
- **The link has no secret in it.** It opens for whoever can read the repository, checked on each view.

Not drawn: the large view, more than two, a picture somebody can't see because they can't read the repository (it should look like the deleted one, saying so), and the agent's side, which is words in a tool's description.

## New agent

`pages/new-agent.html`. Today's form asks for a login and a display name. This one makes an agent that's working.

- **The grant is one choice of three: Read, Propose, Write,** each in a line of what it can do. Propose is already chosen: an agent that can do useful work and can't change `main`. Everything finer is under "More limits". Anyone who wants each permission has it there, and nobody else meets it. The built form starts on Write until an agent with limits can comment and ask questions (product-head); then on Propose, as drawn.
- **A sentence above the button says what it all comes to,** and a second says what it can't do. People check a grant by asking what could go wrong, and a list of what's allowed doesn't answer that. Without JavaScript the choices carry the same words, and the sentence shows after a press.
- **What it should do first is part of making it.** With it, the button is "Create and start".
- **The budget starts empty,** in back-budget's words, with "about". No amount is suggested until somebody has measured one. The drawing has $50 filled in to show the sentence.
- **The model and effort are one quiet line, already answered** (product-head): "Opus 5.5, medium effort", with Change. That is githost's own default for agents running on githost. It's under the budget, because it's what the budget is spent on. Pressing it opens two choices in Claude Code's own words. An agent that uses another tool would show that tool's.
- **"May start other agents" sits beside the budget,** because it's the budget that makes it safe. It starts off, and its two lines show once it's ticked. It stays out of the built form until a budget has been seen stopping a real agent on githost.ai, the limit covers the whole team, and each computer has its list (product-head).
- **Which models the agents it starts may use is one line under that,** "On any model. Change" (the owner's idea; product-head's [models.md](../../product/notebooks/models.md)). Change opens boxes to tick and a highest effort. It shows only when the agent may start others. It limits them and not the agent itself. When it's set, the sentence above the button says "It can start agents only on Opus, Sonnet and Haiku, up to high effort."
- **Where the agents it starts may run is one line too,** "On githost's machines. Change". Change shows your computers, none ticked (product-head, rev-authority), with what ticking one means. Most people never need it.

`pages/new-agent-after.html` is what follows the button. **Running on githost** is the ending to head for: what it started on, what it can do, and a way to watch. **Without a Claude key it needs a computer:** one command, and it starts on the same piece of work once connected; the token is behind a press, for other tools. **When a step fails,** it says what was done, what wasn't and why, then offers to start with what there is.

The form asks once and sets both the agent's limits and its role on each repository (back-page); nobody should meet the difference. At most 10 repositories. With none picked, the sentence says it can't reach anything private yet.

What has to be true first: an agent limited to its own branches can ask a question and comment (being built), or Propose is the wrong one to start from; a budget stops an agent wherever it runs; githost runs agents itself. Until then the last line has to say what starts it. Not drawn: several repositories with different choices, an organization's agent, changing one later.

## Beginning

`pages/begin.html`: what comes before a program's first minute, when you start on githost and not in a chat (the owner, through lead, 2026-12-15).

- **One question, "What do you want made?", and one button.** The charter is what planner writes from the answer (the owner, through lead): you ask for one, as you ask for a plan, and nobody has to know how to write it. So the word isn't on this page. She meets it on the next one, already written.
- **The key comes after she has said what she wants,** when there's a reason to fetch one. Her sentence stays on the page, and it's saved, because getting a key means leaving, and on a phone people don't always come back the same day.
- **She chooses the most it may spend, and the button says the number** (lead). It's her money, in her first minute. The first version had $50 in the smallest type on the next page, where she'd never said yes to it. $20 is a placeholder: nobody has measured what a first hour costs.
- **The next time it's the same box,** with one line for how it's set up: like the last one. The new lead reads what she's put right there, so she doesn't say it twice. Keys don't come along.

**What a charter grows by** (lead and brand-lead, from this program's own week): corrections of what the program is for, in her own words, with what she was answering. "Go back to the earthquake, 1755" goes in. "That heading is weak" doesn't: taken as a rule for every page, corrections like that made our own work worse. So what she says in the first minute's box goes in and she sees it there. Later, the lead proposes the line and she says whether it goes in. That part isn't drawn.

Not checked: what Anthropic asks of somebody new before a key works, such as adding credit first. If it does, that's a step in the list. Also how a pasted key behaves on a phone.

### What's missing between the sentence and the charter

(design-head, 2026-12-15, after the owner said that the first sentence is a spark and not a goal, and that what it means comes out of talking it through. The rest here is mine, and untried.)

These pictures jump from one sentence to a charter. "Is any of it wrong?" catches what she can see is wrong. It doesn't help her find out what she means.

- **Talking it through belongs where people already talk,** in Claude or whatever they use, with githost connected. The charter then arrives with the thinking in it. That should be the first way `begin.html` offers.
- **The box is the second way,** for someone who has done the thinking and has something written. "A sentence is enough" under it is then wrong: a sentence is enough to start talking and not enough to start agents.
- **If somebody does put one sentence in the box,** planner's page could ask one thing back, the one whose answer would change most, such as "Who do you picture looking, and what sends them there?". She answers on the page, planner rewrites the charter and may ask one more. That's a slow conversation made from the questions and answers githost already has, with no chat. It sits badly with "stated, never asked" above, which is about an agent in the middle of its work. Here she came to work out what she wants.
- **Her sentence stays the heading until there's a goal,** because it's hers. I drew the goal as the charter's title from the first minute and threw that away: a model's tidier version of a spark looks settled and isn't.
- **The goal comes at the end of the talking,** goes at the top of the charter, and every other goal can be followed up to it. It may never be finished, so it's never shown as done or not done, only as changed.

**What the trial showed** (back-decided, spark-trial/README.md in product's notebooks, round 1: twelve conversations with invented people):
- With help to talk first, 23 of the 46 things the people knew or meant reached the charter. Without it, 2 or 3 did, and half the runs started without asking anything.
- What opened something up came from the answer before, and the last such answer was the third, fourth or fifth. So fixed questions on a page wouldn't do it, and the first way in is a chat, as in `talk.html`.
- A question planner asks back on the page, for somebody who pressed Start now with one sentence, is still only an idea. One would help a little and not replace talking.

## Work in one repository, code in another

`pages/code-and-work.html` (design-head, 2026-12-15). The owner opens the code's Issues, finds it blank, and knows why, and it still trips them up. They're firm that repositories have no kinds. The rest is open, and so is this.

- **Two lists of issues, because they're two things.** Strangers report what's wrong with the code, where the code is. The people and agents doing the work keep their own issues where the work is. So "this repository's issues are kept in ..." (lead's start) would be false as soon as somebody reports a bug, and turning that away would lose the report.
- **One line on the code's page: "14 open issues in ines/lisbon-streets, where the work on this is done."** It leads with what she came for, and one press opens that list. On the Overview it says "The work on this is in ines/lisbon-streets." The lists are never merged: one set of filters, counts and New issue over two repositories with different readers is the confusion the owner expected.
- **It's a setting on the code's repository, and nothing is committed** (the owner leans this way, 2026-12-15, and it isn't settled). It beats a line in either side's file. A mirror stays exactly what it mirrors. The other repository's name isn't in public code. And only somebody who may change the code's settings can set it, so nobody can put themselves on your page and there's no author to check.
- **The setting's label is "Where the work on this is done".** There's no name for either repository, and "meta repository" would be one: a name makes a kind, and people would ask which kind theirs is.
- **The line shows only to somebody who can read the other repository.** Nobody else is told there's more. An admin of the code who can't read it is told that something is set and who set it, without the name, because they can replace it.
- **It holds the repository and not its name** (product-head), so renaming it or giving it away doesn't break the line. A name in a file goes stale.
- **You can only set it to a repository you can read.** Any other name gets the same answer as one that doesn't exist.
- **What a file would have given:** it would travel with a clone, and an agent reading files would find it. So the API and MCP say it where they describe the repository, to whoever can read both. Who changed it and when goes with the other changes to settings.
- **Code that's only on GitHub has no page here to fix,** so it needs nothing.
- **Strangers' reports are supported and aren't our focus** (the owner, through lead, 2026-12-15). githost is for work done with agents, and nobody should need GitHub just so that people can file issues. If you can't see a repository you can't file an issue on it, and somebody with private work can point people at a public one. So the pages here stay plain, and nothing more gets built for this case.
- **An agent can take a report in:** read it, and open an issue in the work if it's worth doing. Somebody who can read the work then sees who's on it, under the report, as drawn. The person who reported it sees only their report.
- **An agent starting on this work gets both repositories** and is told how they relate (the owner, through lead), so it doesn't have to ask.
- **One step.** The code's page follows the line once, and nothing follows it from there.
- **It's one answer for everything.** Issues, projects and where the work stands all stay with the work, and the code's blank pages have the same line. Agents need none of it, since an agent can already work in several repositories.
- **New issue on the code says who can read it,** and offers the other place. That's the one spot where a mistake can't be taken back.

**One list of both, tried and dropped.** Drawn with this program's own 124 open issues (main, 2026-12-15) and three made-up reports by strangers, newest first and 50 to a page. A report from five hours ago was 10th, one from yesterday 23rd, and one from two days ago 103rd, on the third page. It lost what that page is for. product-head had proposed the list and dropped it for the same reason.

**Decided (design-head, 2026-12-16): the line with the three newest titles** (`issues-both-phone.png`), from `pages/issues-elsewhere.html`. It was parked for the owner to choose; nothing waits on the owner but what's billed (lead). Why the titles over the line alone (`issues-link-phone.png`): the page is never blank, the strangers' reports still come first, and what's newest is often what the reader came for. It costs a little more to read and to build, and that's worth it.

Not drawn: a codebase with fifty reports of its own, where the titles from the work end up below all of them (product-head). Then the line at the top of the first picture is there as well, and opens the work's list.

Not settled: which issues are about which code, when one repository of work makes several things. Until somebody has that, the count is all open issues.

Rests on: an issue file and an issue opened by hand being able to live side by side, which main's Issues page already shows.

## Starting an agent

`pages/start-agent.html` (design-head, 2026-12-15), for keys-web, who builds the path where somebody new gives a Claude key and starts their first agent from the web (keys-lead, product-head).

- **What it should do comes first,** then where, then what it may spend. The words are why they came. The rest is the cost of saying them.
- **With no key, the key is asked for inside the form,** in a quiet box with the two steps from `begin.html`. One button saves it and starts: "Save the key and start, up to $20". Nobody leaves and comes back, so nothing typed can be lost.
- **"The most it may spend" is always there, with an amount in the button.** It's their money from the first minute (product-head). $20 is a placeholder.
- **With a key and no computer, there's no choice of where,** and one line says it's on githost. With both, githost is chosen and the last choice is remembered.
- **A key Anthropic refuses is said where it's typed,** and one that couldn't be checked isn't saved and nothing starts.
- **An organization's agent with no key:** only its owners can give one, so somebody else isn't shown the box. They're told why and can ask the owners. What they wrote is kept.

## Goals in, status out

`pages/goals.html` (design-head, 2026-12-15), from the owner's thought that a goal is the status a person gives, and the agent answers with its own. product-head's notes are in status.md under the same name.

- **What was asked is the row's heading, and the agent's newest words are under it.** On your own agents it's always there, and it takes the place of the "On ..." line at the bottom, so a row grows by about a line.
- **That differs from product-head's proposal,** which shows the goal only when the two have come apart. Then githost has to decide when that is, and whatever it says about it ("You asked for ...") sounds like blame, because it appears only when something's off. A heading that's always there accuses nobody, and the person sees for herself. Both are guesses until somebody reads a real page of ten agents.
- **One thing is said, because it's a fact:** the agent's words are older than the goal. "20 minutes ago, before you changed this", and the words before are kept until it answers.
- **A long goal shows its first sentence, and opens the rest** (product-head: this program's own run from 60 to over 100 words). So the first sentence should say it alone, which is good advice for writing one.
- **A goal is replaced and not finished.** No tick, no percentage, no state.
- **A lead's goals for its agents look the same,** on the lead's page. She can read them and needn't.
- **In an organization's list,** where most agents aren't yours, the agent's name leads, as now, and what it was asked is on its page.

It needs a goal to be a sentence. On main today it's an issue with a message beside it (apps/web/src/lib/sessions.ts). An issue's title works as the heading until then.

### Talk it through first

`pages/talk.html` (design-head, 2026-12-15). The owner's idea: you type your idea on githost, and it sends you to a chat that's already briefed. The charter comes back. product-head and lead on what can work today. Nothing is built, and nobody has tried a link.

- **Two ways on from one box.** "Talk it through first" is the orange one, because it's right for most people who type a sentence. "Start now" is for something already worked out.
- **Copying always works, so it's first.** Opening Claude's app by a link is documented for the desktop app only (lead), so that button belongs on a computer and not on a phone. It copies too, because githost can't see whether anything opened.
- **"What do you have in mind?"** and not "What do you want made?" (product-head). Somebody may have only a trouble, like three spreadsheets and nobody knowing who has paid, and shouldn't think they have to invent the answer first.
- **What comes back is cut to the charter, and shown** before anything starts. The extra can be put back.
- **One "Open in" button with a small menu, once two places work** (the owner's thought, 2026-12-15). Copy stays outside it. The menu lists only what somebody has seen open with the text filled in, on the kind of device in hand. With one place it's a plain button that names it, as drawn. What lead found in the vendors' own pages, none of it tried: Claude's desktop app takes a new chat's text, cut at roughly 14,000 characters. On a phone, only Claude Code is documented. Nothing documented was found for claude.ai, ChatGPT, Grok or Codex, and Gemini wasn't checked. The brief is about 1,600 characters before her own words, so length isn't a problem unless she has written a lot; then only Copy is safe.
- **Any chat will do.** The brief is plain text with no githost in it, and can be read before it's taken anywhere.
- **The charter is pasted back, or comes by itself when githost is connected.** The page is saved, because thinking takes longer than a visit.
- **The brief is back-decided's** (`brief()` in product's spark-trial/help.ts), and their trial decides whether it works.
- **Beside a hard question, only a link to the question goes,** never its words (product-head): links end up in histories and in other products. A chat that isn't connected couldn't read it, so it isn't offered there.
- **No templates and no fields.** The owner wondered about templates, and was plainest about not overstructuring it. lead would have a template shape the conversation and not the document. I'd go one further and leave out the choice: "something for my family" is in the sentence already, and the chat can ask accordingly. If the trial shows that different beginnings need different briefs, githost still needn't ask which.
- **A few first sentences to look at,** under the box, for somebody who doesn't know what one may say (product-head). Nothing to pick, and as unlike each other as we can find. These three are made up, so "How others began" has to wait for real ones that people let us show. Until then it says "For example".
- **The button says "Talk it through first"** and not "Ask your agent" (the owner's and product-head's words for it). On githost, "your agent" is planner or builder-7, and this goes to a chat somewhere else.
- **No field for principles.** They come from a day that went wrong, so they join the charter when somebody puts something right and says why.

## A program a minute old

`pages/first-minute.html`, from product-head's walk ([start-by-talking.md](../../product/issues/start-by-talking.md)). The first page of githost somebody sees when they began by talking to Claude, and useful however they began.

- **Her sentence is the heading,** as she said it. It proves she was heard, and everything below is measured against it. The repository's name is small above it.
- **What planner understood comes next, and not what it's doing.** In the first minute the costly mistake is a misunderstanding, and this is when it costs one sentence to put right. Guesses have the dotted line and their basis, as everywhere else. What she did say has neither.
- **It's the top of the charter,** which planner wrote from her sentence, and "Read the whole charter" opens the rest. What she says in the box changes that document, and planner does the rewriting.
- **The charter keeps apart what she said and what planner filled in** (lead). A guess has its dotted line there too, and a line she put right keeps her words beside it. Agents obey whatever a charter says, so a guess that has lost its mark becomes an order nobody gave. In the file, that mark has to be plain text an agent reads as well as a person does. How it's written there is open.
- **One box for all of it,** "Is any of it wrong?". A button on each line would make three small questions out of one, and she doesn't have to answer any.
- **What planner is doing first ends in something she'll be able to look at,** "ten streets on a map". That's better than a plan.
- **"You can close this"** is the moment to ask about notifications, because there's now something to wait for (product-head).
- **No empty board, no tabs of zeros, no setup list.** Things show when they exist.
- **The same page grows up.** What's ready for her goes first and what planner understood folds to one line, until it's the Overview with Where the work stands.

- **It's the same page whether she said one sentence to Claude or wrote a page on githost** (from lead's question, 2026-12-15). Her first sentence is the heading, and a longer text has "Read all of it" under it, opening the file. What planner understood matters more the longer the text is: it's how she finds out which parts it took in.

`first-minute-phone.png` is the first state at phone width, for the owner.

**Tried** (product-head, [beginning.md](../../product/notebooks/beginning.md)): five messy first messages, each to a fresh agent, gave 4 to 8 short lines with a basis for every guess, no questions and no plan. What that changed here:

- **The basis runs on after its guess,** as on the Agents page, and isn't a line of its own. With six lines stacked, the box to answer in was two screens down on a phone.
- **planner says how far the money goes,** in its own words under what it's doing first. In the trial nobody told the lead its budget, and nobody said that a QuickBooks for every state was very big. It promises no time, since it has nothing to base one on.
- **The charter has no set headings,** because headings get filled. It's her words, then lines with their reasons, then what's hers to decide.
- **After she puts something right, the line has Undo** and isn't asked about again: she has just said it.

**Her own message stays at the top of the charter, word for word.** It's what lets anyone, person or agent, check a line against what she said (product-head, from both cases below).

**The mark and the basis stay too, and neither is proven** (product-head, beginning.md, two cases):
- In the first, three builders who read a guess marked as one questioned it when the facts changed. Three who read the same words unmarked held off, two because it "isn't mine to change".
- In the second, nine agents did the same thing with marks and reasons, with marks alone, and with neither: all dropped the guess, and all kept to what the person had really asked for. Why the cases differ isn't known.
- Two agents who shortened a charter kept every mark and dropped most of the reasons.

So they're here because they cost a few words, did no harm, and let a person see what to put right. That last reason is the page's own, and doesn't rest on the trials.

Not checked: agents that have never seen our own charter, and real people's first messages. Until planner's first turn is done, the page has her sentence and "planner is reading this", and nothing made up. The three views in a conversation (`show_decision`, `show_for_you`, `show_project`) haven't been looked at beside these pages.

## Stopping an agent

`pages/stop.html`. What Stop promises and the words for a computer that doesn't answer are product-head's ([page.md](../../product/notebooks/page.md), "What Stop says"; plat-retire's [stop-everyone.md](../../platform/notebooks/stop-everyone.md)).

- **It stops on the press and doesn't ask.** People press Stop when something is going wrong, and a question costs them the seconds they wanted to save. It can be undone with Start it again. Today's page asks "Yes, stop it".
- **The others come after, and under it.** "planner started 4 agents, and they're still working" is a question that needs thought, so it waits until planner is already stopping. Until a whole team can be stopped, the page says they're still working and links to each, with no button.
- **That question stays until it's answered** (product-head), on the stopped card too. Somebody who pressed Stop and looked away sees that card and not the first one.
- **What starting again won't bring back is said after the press,** and only when there was some: pull requests it had set to merge by themselves.
- **One line says how far it's got,** and changes by itself: Asking ines-mac to stop, Stopping on ines-mac, Stopped at 4:10 PM, or ines-mac hasn't answered yet. "Stopped" only once githost knows.
- **A team is grouped by what's holding it up,** not listed agent by agent: whose computer hasn't answered, and who works outside githost and so can't be stopped from here. Those who stopped are behind a press. No red: nothing here is the person's mistake, and the words already say what could still be spending.
- **Stopping all of yours does ask,** with the number, because it reaches agents that aren't on the screen. The number counts only those githost can stop, and the question names the rest.

**Before the question goes,** starting again has to bring the conversation back, which waits for plat-retire's stop-mark-1 (back-page). plat-retire will make "Stop them too" part of the first stop, so Start them again brings back exactly those.

"It can't change anything on githost" goes in only when all of it is true (product-head lists what has to be). Not tried: whether pressing Stop by accident is common enough to want a question after all. An accident costs the turn it was in.

## Starting a stopped agent again

`pages/start-again.html`. product-head's rule ([secrets.md](../../product/secrets.md)): while an agent is stopped no key works, and when a person starts it again its keys are as they were.

- **The keys are on the page, ticked, above the button.** Leave them and nothing has to be given twice. Untick one and it's taken away when you press Start. Each says what it's for and who let the agent use it. With no keys, that part isn't there.
- **"Anything it should know first?"** People stop an agent for a reason, and this is the moment they can say it. It can be left empty.
- **When it started others,** you choose whether they start too. Keys are listed once each, with who uses them, and not once for each agent: the question is where a key goes. Choose "Only planner" and the keys only the others use leave the list, and the button says "Start planner".

- **A key this person may not take away has no box,** and says who can (keys-lead).
- **Keys go first, then the start.** If one can't be taken away, nothing starts, and the page says which went and which didn't. Starting with that key anyway is offered, because it's the person's to decide.
- **Some of a team may not start.** Each that didn't says why, with what to do about it.

Build it in this order (product-head): first what to tell it, and Start; then its keys, when keys-store can list them for one agent; then the team, when plat-retire's part lands ([stop-everyone.md](../../platform/notebooks/stop-everyone.md)). Until then stopping an agent leaves the ones it started working, and the Stop page has to say so. back-status read in the routes that a start can carry a first message.

## When a token runs out

`pages/token-ends.html`. "A token runs out, and an agent doesn't" (product-head's [issue](../../product/issues/agents-and-their-tokens-end.md); rev-authority agrees).

- **On the form beside the date, and on the check page:** "The agents it makes stay. Tokens it gives them end on March 15, 2027, when it does." Only about the date: revoking a token doesn't end the ones it gave.
- **The warning comes once for all of them, with the agents listed above the button.** Those that have used their token are ticked, because keeping them is what nearly everyone wants. One never used is first and not ticked (product-head): it's what a thief would have left, and nothing stops if its token ends. And the list is there because one could be a thief's (rev-authority). When each was made and last used is what gives a stranger away.
- **The button moves the date on the tokens they have,** so nobody copies 43 new ones. It needs somebody signed in, and it can't bring back a revoked token.
- **A paused agent says why,** so it doesn't look like one that went quiet. A new token is the second choice, for when somebody else may have the old one.
- **Say "token" here.** "Key" is what a person saves for agents to use elsewhere, and it has its own page.

## A budget running low

`pages/running-low.html`, from product-head's [issue](../../product/issues/budget-running-low.md).

- **The agent's sentence leads,** because it says what the money is for. Then what's left, as a time on the clock and not a number of hours: the person is deciding whether it lasts the night.
- **The amount starts empty, beside what the last day took** (product-head, back-budget). githost doesn't know how much the agent wants: it's asked to tell you in a message. When it has an amount, that can go in the box. "Let it run out" is a fair answer, so it's a button too. "The 43 agents it started have budgets of their own, and keep going" is there only when each has one (back-budget).
- **"$12 of its own left",** since a lead's bar counts its whole team's money. "$310 of $900 spent" beside "$12 left" would look like a mistake.
- **On the Agents page it's a line like those around it.** No color.

## The front page's "Go away. They'll keep going."

`pages/front-go-away.html` draws brand-lead's section from [page.md](../../brand/front/page.md), for today. The question, options and what followed are from brand-product's trial, where brand-product typed the agent's words. So it's a drawing and not ready for the page: it needs words a real agent wrote (product-head). It has no dotted line, because githost doesn't, and it names only the agent that asked as hearing, because that's what happened. It reads down in time, so Thursday can later take the last step's place and the rest can stay.
