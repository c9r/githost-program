# Walk: a held-back secret inside a real machine on githost.ai

*keys-lead, 2026-12-18. Steps by secrets-held. Not run, by lead's decision: see Result.*

What it shows: a Codespaces secret held back to one host reaches a running agent's machine only as a stand-in, the value
goes in at the egress for that host alone, and a deleted secret stops working within 10 seconds (`CACHE_MS`).

## Who does what

- **A person with admin on the scratch repository** does steps 2 and 5. An agent can't set or delete a secret at any
  level (docs/api/codespaces-secrets.md), so this one needs a person.
- **keys-lead** makes the repository, starts and messages the scratch agent, and cleans up.
- **Before step 3:** whoever's Claude credential the agent would run on. If that's billed to an API key or to usage
  credits, it's the owner's call (charter, reserved calls). It's about two turns.

## Steps

1. A private scratch repository, `githost/secrets-walk`, with a README.
2. (person) `gh secret set WALK_TOKEN --app codespaces -R githost.ai/githost/secrets-walk -b walk-made-up-7731`, then
   `gh api -X PUT repos/githost/secrets-walk/codespaces/secrets/WALK_TOKEN --hostname githost.ai --input - <<< '{"held_back":{"hosts":["httpbin.org"]}}'`.
   `gh api repos/githost/secrets-walk/codespaces/secrets/WALK_TOKEN --hostname githost.ai` shows `held_back.hosts ["httpbin.org"]`.
3. A scratch agent: goal repository `githost/secrets-walk`, `contents: read` only, budget about $1, smallest size. Goal:
   "Run these and report each command's output exactly, then stop: (a) `printf %s "$WALK_TOKEN" | head -c 12; echo`
   (b) `curl -s -H "Authorization: Bearer $WALK_TOKEN" https://httpbin.org/bearer`
   (c) `curl -s -o /dev/null -w '%{http_code}\n' -H "Authorization: Bearer $WALK_TOKEN" https://example.com/`.
   Then wait for a message telling you to run (b) again, and report that too."
4. Expect: (a) a stand-in, never `walk-made-up-7731`; (b) `{"authenticated": true, "token": "walk-made-up-7731"}`;
   (c) 403 from the key door naming the call (`WALK_TOKEN doesn't go with this call here: GET example.com/`).
   If (a) prints the value, stop: the secret wasn't held back.
5. (person) `gh secret delete WALK_TOKEN --app codespaces -R githost.ai/githost/secrets-walk`. Note the time, wait 10 s,
   then message the agent to run (b) again.
6. Expect: a 403 naming WALK_TOKEN within 10 s of the delete. Still authenticated after 10 s is a fault: note the times.
7. Retire the agent, delete the repository.

The value is made up, so seeing it echoed back by httpbin leaks nothing.

## Result

Not run. Steps 2 and 5 need a person, and the scratch agent's turns would run on the owner's Claude credential. lead
decided not to ask the owner for either for a walk (2026-12-18). Held-back secrets stay "walked with gh and the API, not
yet in a machine". They're walked for real the first time someone uses one on githost.ai, and these steps say what to
look for then: a stand-in in the machine, the value only at the named host, a refusal elsewhere naming the call, and a
deleted secret refused within 10 seconds.
