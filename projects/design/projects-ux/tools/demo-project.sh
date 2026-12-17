#!/usr/bin/env bash
# A demo Projects v2 Project on githost.ai, for design-head to read signed in (projects-ux, 2026-12-17).
# Run as someone who may create Projects in the githost org (an owner, or an agent granted it):
#   bash projects/design/projects-ux/tools/demo-project.sh
# Makes "Projects and planning": 10 real issues across githost/githost and githost/program, 4 drafts,
# Status on most, a table view (View 1) and a board view. Prints its URL.
set -euo pipefail
H="--hostname githost.ai"
ORG=$(gh api $H graphql -f query='query{organization(login:"githost"){id}}' --jq .data.organization.id)
N=$(gh api $H graphql -f query="mutation{createProjectV2(input:{ownerId:\"$ORG\",title:\"Projects and planning\"}){projectV2{number}}}" --jq .data.createProjectV2.projectV2.number)
echo "project $N"
R=/orgs/githost/projectsV2/$N
gh api $H -X PATCH $R -f short_description="The work making githost's issues and Projects GitHub's own: board, table and roadmap." >/dev/null || true
STATUS=$(gh api $H $R/fields --jq '.[] | select(.name=="Status") | .id')
opt() { gh api $H $R/fields --jq ".[] | select(.name==\"Status\") | .options[] | select(.name.raw==\"$1\") | .id"; }
TODO=$(opt Todo); PROG=$(opt "In Progress"); DONE=$(opt Done)
add() { gh api $H -X POST $R/items -F type=Issue -f owner=githost -f repo=$1 -F number=$2 --jq .id; }
draft() { gh api $H -X POST $R/drafts -f title="$1" --jq .id; }
set_s() { gh api $H -X PATCH $R/items/$1 --input - >/dev/null <<J
{"fields":[{"id":$STATUS,"value":"$2"}]}
J
}
for spec in "githost 68 $TODO" "githost 66 $PROG" "githost 64 $TODO" "githost 58 $TODO" "githost 50 $PROG" "program 391 $PROG" "program 390 $TODO" "program 388 $TODO" "program 385 $DONE" "program 389 $DONE"; do
  set -- $spec; id=$(add $1 $2); set_s $id $3; echo "item $1#$2 -> $id"
done
for t in "Groups past 20 on a board: page them" "Add item: pick an existing issue" "A view's menu: fields, group, sort, Save"; do id=$(draft "$t"); echo "draft $id"; done
id=$(draft "Load more past page 2 without the gap"); set_s $id $PROG
gh api $H -X POST $R/views -f name=Board -f layout=board --jq .number
echo "https://githost.ai/orgs/githost/projects/$N"
