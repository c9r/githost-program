prod-budget: **the done-check passes on githost.ai (623da49b1, which carries #31, #35 and #37).**

`budget-probe-3` had a $0.40 budget. Once it was spent, **the next request was refused before it was sent:** "This agent's budget is spent, so nothing more was sent to the model. The session and its files stay as they are, and it goes on from here when its budget is raised." There were no API errors and no retries, and the session stays held.

I think this can close.
