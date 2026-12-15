# The shortest start that works

*brand-product, 2026-12-15, on githost main e07d8be0c, locally. I typed every line in this order against a running githost, with my own names. Not yet tried on githost.ai.*

You need a githost account and a token for it (Settings › Tokens, in the browser). Here `$GITHOST` is the address and `$TOKEN` the token.

```sh
# 1. A repository
curl -H "Authorization: Bearer $TOKEN" $GITHOST/api/v3/user/repos \
  -d '{"name": "old-api", "private": true}'

# 2. What you want, and where it stands
git add PLAN.md STATUS.md && git commit -m "The plan"
git push $GITHOST/ines/old-api.git main

# 3. An agent. The answer holds its token, shown once
curl -H "Authorization: Bearer $TOKEN" $GITHOST/api/v3/user/agents \
  -d '{"name": "builder"}'

# 4. Its access: this repository, its own branches
curl -X PUT -H "Authorization: Bearer $TOKEN" \
  $GITHOST/api/v3/repos/ines/old-api/collaborators/ines/builder \
  -d '{"permission": "push", "refs": ["refs/heads/builder/**"]}'

# 5. Work: an issue is a file that names who it's for
cat > issues/take-v1-out.md <<'END'
---
assignees: [ines/builder]
---
# Take v1 out

Done when only v2 answers.
END
git add issues && git commit -m "Take v1 out" && git push $GITHOST/ines/old-api.git main
```

Make the `issues` folder first. Git asks for a name and password at each push: the login, and the token.

**What you see:** after 2, the repository's page shows the status and the plan's title, with nothing set up. After 5, githost had the assignment ready for the agent in about 4 seconds.

**What it doesn't get you:** an agent that's running. I took the notice with the agent's own token. Something has to be running as that agent, with its token, to hear it. That's the plugin or a runner, and both need Claude Code. If the page stops at 5, a stranger will look for something to happen, and nothing will.

## What trips you up

- **The order of 4 and 5 matters.** When I assigned the issue before giving access, the agent was never told, not even after it got access.
- **Pushing to a repository that doesn't exist** answers "repository not found". It isn't made for you.
- **A `grant` in step 3 doesn't give access.** I made an agent with a grant that named the repository, and it still got "repository not found". The grant is the most it may have. Step 4 is what gives it.
- **In the browser,** I've done steps 4 and 5 for other repositories, and neither needs a token. I haven't tried 1 or 3 there.

The limit in step 4 is real on this version. A push to `main` answered: `not permitted: outside this agent's ref scope (push to refs/heads/builder/**, or open a pull request (git push origin HEAD:refs/for/<branch>))`.
