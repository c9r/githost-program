# Limiting the models an agent may start others on

product-head, 2026-12-15. Decided after the owner leaned this way and lead made the case. I had said the budget was enough. It isn't: a budget says how much may be spent and not on what, and "nobody here uses Fable" is something a person should be able to say once and have hold all the way down.

## What it is

- **Part of the grant, beside "May start other agents".** No limit unless someone sets one, so most people never see it, under "More limits".
- **A list of models by name, and a highest effort for each tool.** On the form it's "Any model" or "Only these", with boxes to tick (design-head), so "not Fable" is everything ticked but Fable. Effort has an order within one tool, so there it's "up to high". So githost needs no order of its own, and one list can hold models from several companies.
- **A model that comes out later isn't on the list until someone adds it.** The refusal says which models are allowed and who can add one.
- **It covers everyone the agent starts, and everyone they start.** Each can narrow it and none can widen it. It doesn't bind the agent holding the grant, so a lead on Fable can be kept from starting others on Fable.
- **A start that names no model** takes its starter's, as before. If that isn't allowed, the start is refused with the list; githost never picks another.
- **Changing the list** holds from an agent's next call to the model where githost carries the calls, and from its next start elsewhere.

## Where it holds

- **In our containers, on every call to Claude.** Checking only at the start wouldn't hold: an agent can change its own model, or send the request itself. Calls that use the person's key pass through githost's door, and each names its model. The list belongs in auth's answer to "may this agent call Claude?", which is already asked before each call (runner-hosted). The door must parse the whole request and send on what it parsed, or an agent could name two models. That needs a size limit; its cost isn't measured.
- **On a person's own computer, only when the agent is started.** Its calls don't pass through githost, so it could switch afterward. The page says so, and shows the model the agent reports.

## Not checked

- Holding effort on every call. Claude Code's requests do carry it (runner-cloud captured them, 2.1.348), so the door could check it as it would the model. Nobody has tried. Until then the effort limit is checked when an agent is started, and the page says no more than that.
- What Claude Code calls on its own in the background, such as a smaller model for small jobs. A list without that model might break an agent, so the form may have to include it and say so.

## Order

**Checking at the start comes first, on both kinds of machine, and it's enough to ship.** The check on every call comes when it's worth its cost. The owner sees a container as a general-purpose machine that's tightened over time, with usability counting as much as control. Until the second part is built, the page says the limit is checked when an agent starts, and nothing more.

After choosing a model and effort works, and with "May start other agents", since it limits nothing before then.

## In our containers, githost always names both

Left alone, Claude Code picks by how it's paid for: Opus 5.5 with an API key, Sonnet 5.5 with a made-up sign-in token, both at medium effort (runner-cloud, 2.1.348; a real token's plan might change it again). So an agent could change model because its key changed, and the New agent form couldn't say what it would get. When neither the starter nor the person has chosen, githost passes a default of its own and the form shows it. The first real run uses `claude-opus-5-5` at medium effort. Both last through sleep, resuming and a sudden kill in the container test.
