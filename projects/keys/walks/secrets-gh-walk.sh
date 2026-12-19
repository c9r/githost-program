#!/bin/zsh
# secrets-held's gh walk on a running serve:system. Usage: gh-walk.sh <walk dir with env.sh>
# Prints each step with gh's own output and exit code. Reads nothing back as "passed": a person reads it.
# The values set are made up here. No token is printed.
source "$1/env.sh"
export GH_CONFIG_DIR="$1/gh"; mkdir -p "$GH_CONFIG_DIR"
export GH_HOST=github.localhost GH_TOKEN=$GWEN GH_ENTERPRISE_TOKEN=$GWEN
for v in HTTP_PROXY HTTPS_PROXY http_proxy https_proxy ALL_PROXY all_proxy; do export $v=$BASE; done
export NO_PROXY=127.0.0.1 no_proxy=127.0.0.1
export GH_TELEMETRY=false GH_NO_UPDATE_NOTIFIER=1 GH_PROMPT_DISABLED=1
n=0
step() { n=$((n+1)); echo; echo "## $n. $1"; shift; "$@" 2>&1; echo "[exit $?]"; }
S=user/codespaces/secrets

step "an organization" gh api -X POST admin/organizations -f login=orbit --jq .login
step "gwen's repository" gh api -X POST user/repos -f name=demo --jq .full_name
step "the organization's repository" gh api -X POST orgs/orbit/repos -f name=plans --jq .full_name
step "an agent of gwen's" gh api -X POST user/agents -f name=helper --jq '{id, login}'
AGENT=$(gh api user/agents --jq '[(.agents // .)[] | select(.login == "gwen/helper")][0].id' 2>/dev/null); echo "agent id: $AGENT"

step "gh secret set, repository" gh secret set NPM_TOKEN --app codespaces -R github.localhost/gwen/demo -b made-up-repo
step "gh secret list, repository" gh secret list --app codespaces -R github.localhost/gwen/demo
step "gh secret set, organization" gh secret set ORG_TOKEN --app codespaces --org orbit --visibility all -b made-up-org
step "gh secret list, organization" gh secret list --app codespaces --org orbit
step "gh secret set, user" gh secret set MINE --user -R github.localhost/gwen/demo -b made-up-user
step "gh secret list, user" gh secret list --user
step "Actions secret, repository" gh secret set DEPLOY_TOKEN -R github.localhost/gwen/demo -b made-up-actions

step "a name a machine reads: refused" gh secret set LD_PRELOAD --app codespaces -R github.localhost/gwen/demo -b x
step "GITHUB_ name: refused" gh secret set GITHUB_X --app codespaces -R github.localhost/gwen/demo -b x
step "the same machine name for Actions: taken, since an Actions secret is named only in a workflow" gh secret set LD_PRELOAD -R github.localhost/gwen/demo -b x

step "a new secret of one's own: no agent yet" gh api $S/MINE
step "choose the agent" gh api -X PUT $S/MINE/agents/$AGENT
step "its agents" gh api $S/MINE/agents
step "take it away" gh api -X DELETE $S/MINE/agents/$AGENT
step "its agents now" gh api $S/MINE/agents --jq .total_count
step "held back to a host" gh api -X PUT $S/MINE --input - <<< '{"held_back":{"hosts":["httpbin.org"]}}'
step "as it reads" gh api $S/MINE --jq '{agents, held_back}'
step "to another host without the value: refused, value-needed" gh api -X PUT $S/MINE --input - <<< '{"held_back":{"hosts":["example.com"]}}'
step "not held back any more, without the value: refused, value-needed" gh api -X PUT $S/MINE --input - <<< '{"held_back":null}'
step "held_back of the wrong form: refused" gh api -X PUT $S/MINE --input - <<< '{"held_back":{"hosts":[]}}'
step "held back at the repository" gh api -X PUT repos/gwen/demo/codespaces/secrets/NPM_TOKEN --input - <<< '{"held_back":{"hosts":["registry.npmjs.org"]}}'
step "as it reads" gh api repos/gwen/demo/codespaces/secrets/NPM_TOKEN
step "held back at the organization" gh api -X PUT orgs/orbit/codespaces/secrets/ORG_TOKEN --input - <<< '{"held_back":{"hosts":["httpbin.org"]}}'
step "agents at an organization: refused" gh api -X PUT orgs/orbit/codespaces/secrets/ORG_TOKEN --input - <<< '{"agents":"all"}'

step "the model login" gh secret set ANTHROPIC_API_KEY --user -b sk-ant-api03-made-up-for-the-walk
step "its defaults" gh api $S/ANTHROPIC_API_KEY --jq '{agents, held_back}'
step "the model login at an organization" gh secret set ANTHROPIC_API_KEY --app codespaces --org orbit --visibility all -b sk-ant-api03-made-up-for-the-walk
step "starts held back there" gh api orgs/orbit/codespaces/secrets/ANTHROPIC_API_KEY --jq .held_back
step "the model login at a repository" gh secret set ANTHROPIC_API_KEY --app codespaces -R github.localhost/gwen/demo -b sk-ant-api03-made-up-for-the-walk
step "starts held back there too" gh api repos/gwen/demo/codespaces/secrets/ANTHROPIC_API_KEY --jq .held_back
step "let go further there without the value: refused, value-needed" gh api -X PUT repos/gwen/demo/codespaces/secrets/ANTHROPIC_API_KEY --input - <<< '{"held_back":{"hosts":["example.com"]}}'
step "a subscription's login at an organization: taken from a site administrator" gh secret set CLAUDE_CODE_OAUTH_TOKEN --app codespaces --org orbit --visibility all -b sk-ant-oat01-made-up

step "delete, user" gh secret delete MINE --user
step "delete, repository" gh secret delete NPM_TOKEN --app codespaces -R github.localhost/gwen/demo
step "delete, organization" gh secret delete ORG_TOKEN --app codespaces --org orbit
step "gone" gh api $S/MINE
