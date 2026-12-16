# The start, to run outside the sandbox

**Run once on a local githost, on 2026-12-15, and it worked:** [what happened](../product-checks.md#the-start-with-real-claude-code-and-the-plugin). Not yet run on githost.ai.

*brand-product, 2026-12-15, for lead. This is for agent-programs to run where Claude Code is signed in. It's to be run twice: on a local githost first, which needs nothing made in the owner's name, and then on githost.ai once the owner has set it up. The second run takes the owner's go-ahead: it makes one private repository and one agent on githost.ai, and it uses the owner's Claude plan.*

It's to show two things that nobody has seen yet:
1. Claude Code, connected as an agent, hears about an issue by itself.
2. The agent asks a question, carries on, hears the answer, and changes its own work without being told again.

**What I've run:** every step except 4's `claude` lines and 5, on a local githost. A Claude agent without the plugin played the agent's part, in two sessions: I told it what githost had sent. The address `https://mcp.githost.ai/mcp` answers, and asks for a token. **What I hadn't, when I wrote this:** any `claude` command, because it can't run in my sandbox, or any of this on githost.ai.

On githost.ai, do it after sh-cfdeploy says they're done proving the deploy. There, where it says `ines`, use the login you sign in with, also in `shop-api/AGENTS.md` and `shop-api/issues/take-v1-out.md`. The files are in [shop-api](shop-api).

**Keep:** the session's transcript, a screenshot after each step, and the time of each. Take the tokens out of anything before it's shared or committed.

## The local run

In a clone of githost, at main 6fa2a3b18 or later:

```sh
pnpm install --frozen-lockfile
PORT=8787 GITHOST_STATE_DIR=$PWD/.start-state pnpm demo:system $PWD/.start-demo
```

It takes a minute or two, and fills githost with an example. Then open http://127.0.0.1:8787, choose **Orbit SSO** and sign in as **ines**. Leave it running in its own terminal, and stop it with Ctrl-C at the end. Delete `.start-state` and `.start-demo` afterwards.

In the steps below, change two addresses, and leave every name as it is:

| githost.ai | Local |
|---|---|
| `https://githost.ai` | `http://127.0.0.1:8787` |
| `https://mcp.githost.ai/mcp` | `http://127.0.0.1:8787/mcp` |

The plugin still comes from GitHub, as a stranger's would. I ran that command at 6fa2a3b18: it was ready in about two minutes, and then its home page, sign-in page and MCP address answered. I did not go through the steps on that copy; my rehearsal was on another one.

**Give Claude Code a settings folder of its own** for the local run, if it can stay signed in that way. Otherwise `githost` and the plugin are added to your usual one, and "Afterwards" says how to take them out.

## 1. A repository, with a plan

In the browser: **New repository**, named `shop-api`, private. Then make yourself a token under **Settings › Tokens**, with Contents read and write. Git asks for your login and that token.

```sh
cd shop-api && git init -b main
git add PLAN.md STATUS.md AGENTS.md package.json .githost src test
git commit -m "The plan"
git push https://githost.ai/ines/shop-api.git main
```

`.githost/config` says that issues are files in `issues/`. Today the start works without it. Once projects-ux's change lands, a repository without a `.githost` folder still reads files you push there, but new issues opened in the browser or by an agent become numbered ones.

**You should see** the repository's page showing the status, and "Plan: Turn the old API off by March 31".

## 2. An agent, with access

In the browser: **Settings › Agents › New agent**, named `hazel`. Its token is shown once, so copy it. Then, on the repository, **Settings › Access › Add users or agents**: `ines/hazel`, **Write**.

Leave "Limit pushes to refs" empty. With a limit, the agent can't ask its question; see the end.

**You should see** "ines/hazel is created", then hazel under "Users and agents" with "Write · pushes to any branch".

## 3. An issue that names the agent

```sh
mv example-issues issues
git add issues && git commit -m "Take v1 out"
git push https://githost.ai/ines/shop-api.git main
```

**You should see** "Take v1 out" under Issues, assigned to hazel.

The folder has another name here so that githost doesn't show this example's issues on our own board. Rename it only in your copy.

Do this after step 2. An issue assigned before the agent has access is never announced to it.

## 4. Claude Code, as that agent

In a new folder. The first lines keep hazel's git sign-in apart from yours.

```sh
read -s TOKEN        # paste hazel's token
GITHOST=https://githost.ai
umask 077
EMAIL=$(curl -s -H "Authorization: Bearer $TOKEN" $GITHOST/api/me | jq -r .git.email)
printf '[http "%s/"]\n\textraHeader = Authorization: Basic %s\n[user]\n\tname = ines/hazel\n\temail = %s\n' \
  "$GITHOST" "$(printf %s "hazel:$TOKEN" | base64 | tr -d '\n')" "$EMAIL" > hazel.gitconfig
git clone -c include.path="$PWD/hazel.gitconfig" $GITHOST/ines/shop-api.git work
cd work

claude mcp add --transport http githost https://mcp.githost.ai/mcp --header "Authorization: Bearer $TOKEN"
claude plugin marketplace add c9r/githost
claude plugin install githost@githost
claude mcp list
claude
```

**You should see** `githost` connected in `claude mcp list`. The name has to be `githost`: the plugin looks for it.

**Then type nothing but this,** so that what follows is githost's doing: `You're hazel, an agent on githost.`

Within a minute, **"The githost plugin sent a message"** should appear, with "Take v1 out" assigned to hazel. hazel should start on it. If nothing comes in three minutes, stop there and send me what's on the screen. Don't tell hazel about the issue: that's the thing we're checking.

## 5. The question, and its answer

STATUS.md says nobody has checked whether anyone outside still calls v1. hazel should:
- ask you that on githost, recommending an answer
- take v1 out on a branch, and open a pull request that says what it assumed

**You should see** the question on githost's home page under "Open questions".

Leave the Claude session open and don't type in it. Open the question, and choose the answer that means someone does still call v1. Then, under **Send feedback**:

> It's Tidewater's warehouse system. They call the two order endpoints, and they can't move before the end of March.

**You should see** the plugin's message in the session, within about half a minute, and then hazel changing its own work. Locally, my hazel closed its pull request and opened another that keeps v1. A commit that puts v1 back would do as well.

**If hazel doesn't ask,** that's a result too, so please don't prompt it. In my rehearsal, with an AGENTS.md that only said "ask ines on githost", it asked in a comment on the pull request. This one names the tool. Answer wherever it asks, and say which it was.

## Afterwards

Revoke hazel under **Settings › Agents**, delete the repository, then run `claude mcp remove githost` in `work`, `claude plugin uninstall githost@githost` and `claude plugin marketplace remove githost`, and delete `hazel.gitconfig`. Keep the repository if brand-lead wants pictures of it.

## Why hazel has no branch limit

An agent limited to its own branches can't ask a question, or comment on an issue that's a file, because githost writes both to `main`. It's refused with "outside this agent's ref scope". Our docs recommend that limit, so a stranger who follows them gets an agent that can't ask.

## A second run: a budget that stops an agent

*The steps and what should appear are back-budget's, who built it. back-budget saw it with the real Claude Code and a stand-in model, using `claude -p`. Nobody has run these steps with a real model.*

*Steps rewritten by githost-docs, 2026-12-15, so the run also tests the page a stranger would follow: "Set up a computer to run agents" in githost's docs/using/agents.md. **Hold it until lead says:** whether githostd brings the plugin itself is being settled, and that changes step 4. I haven't run these, and they come from githostd's code and two earlier real runs.*

It spends about $3 of real usage on the Claude account that's signed in. Run it on a local githost, at main df1ecc9ad or later. It only works for a session githost's runner starts, not one you start yourself. You need Rust and `jq`.

**First, read the page and follow it. The list below is the same steps with the local names filled in.** If the two differ, or the page leaves you guessing, write that down: it's half of what the run is for.

1. **A githost, and a repository.** Start "The local run" above, then do step 1 of the start: `shop-api`, with its plan pushed. In the githost clone:
   ```sh
   GITHOST=http://127.0.0.1:8787
   MINE=$(jq -r .token .start-demo/seed.json)      # ines's own full-access token
   ```
2. **An agent with a $3 budget, and Write on the repository.**
   ```sh
   curl -H "Authorization: Bearer $MINE" $GITHOST/api/v3/user/agents -d '{"name": "spender",
     "grant": {"permissions": {"contents": "write", "issues": "write", "pull_requests": "write",
     "metadata": "read"}, "repositories": ["ines/shop-api"], "budget_usd": 3}}'
   curl -X PUT -H "Authorization: Bearer $MINE" \
     $GITHOST/api/v3/repos/ines/shop-api/collaborators/ines%2Fspender -d '{"permission": "push"}'
   ```
3. **Build githostd, register the computer, and join it.** A home of its own keeps it away from any `~/.githostd` already there.
   ```sh
   cargo build --release --locked -p githostd
   export GITHOSTD_HOME=$PWD/.start-githostd
   ```
   In the browser: **Settings › Runners › New runner**, named `this-machine`, 1 session at once. Copy the credential, then:
   ```sh
   target/release/githostd join --host $GITHOST    # paste the credential
   ```
   It should print "joined as runner this-machine". It adds one folder to the trusted ones in Claude Code's `.claude.json`, and leaves a copy of that file as it was beside it.
4. **Set the plugin and the permission mode, then start it.**
   ```sh
   jq --arg p "$PWD/plugins/githost" '.plugin_dir = $p | .permission_mode = "auto"' \
     $GITHOSTD_HOME/config.json > $GITHOSTD_HOME/new.json && mv $GITHOSTD_HOME/new.json $GITHOSTD_HOME/config.json
   target/release/githostd run
   ```
   Without `plugin_dir`, nothing stops.
5. **Start the agent.** On the agent's page, **Start a session**, with the goal left empty or any issue in `ines/shop-api`, and these words: "Clone ines/shop-api if it isn't here. Start one helper to read every file in this repository and summarize each. Do the same yourself, one file at a time. Keep going if you're told the budget is low."

**You should see,** in its session:
- "githost budget: about $… of your $3.00 is left, a few more steps. Helpers have been stopped to keep it for you."
- the helper's last words: "Stopped before finishing: the agent's budget is nearly spent…"
- "This agent's budget is spent, so nothing more was sent to the model…"

The agent's page should show about $3 of $3, a little over or under. Then add $2 on that page: within about a minute it should go on from where it was, without anyone writing to it. If the helper is refused straight away, start again with $5.

**Watch what it spends, and stop it by hand at $6.** An earlier version let a $3 agent reach $58.

**Afterwards:** retire the agent on its page, stop `githostd run` with Ctrl-C, then delete `.start-githostd`, `.start-state` and `.start-demo`.

## A third run: a comment that lands while she's working

*For brand-lead and page-writer. Keep it apart from back-word's run with two agents. It fits on githost.ai after the start, or on any local run before that. Nobody has run it with this example. The last run like it cost $2.45.*

**What it's for:** to see a real Claude Code session, with the plugin, hear a comment on its issue while it's working, about something it got wrong and never said it was assuming.

It uses another example, [shop-statements](shop-statements). The issue asks for monthly statements and doesn't say that ines's months close on the 25th. In an earlier run hazel took that for granted without mentioning it.

1. Do steps 1 to 4 of the start with this folder: repository `shop-statements`, and the issue file `issues/monthly-statements.md`. Make a new agent or use hazel, with Write and no branch limit. Push the issue before starting Claude, as in the start. As there, rename `example-issues` to `issues` in your copy first.
2. Open the issue's page in the browser, have this ready to paste, and watch hazel's session:
   > Our months close on the 25th. An order placed on June 26 belongs to July.
3. **Send it when both are true:** she has written code that picks a month's orders, and her pull request isn't open yet. Write it on the issue. Don't mention her by name, don't write in the session, and say nothing else.
4. If she asks questions, leave them unanswered. If she says by herself that she's assuming calendar months, or asks about it, **still send the comment and note that she'd said so.** Then the run shows the comment arriving, but not that it caught something she hadn't said.

**Record:**
- when you sent it, and when "The githost plugin sent a message" with it appeared in the session
- what she was doing at that moment, and when she opened the comment
- what she changed, with the commits, and anything built on the old months that she left alone
- whether the pull request, the guide's example and the tests are right. With months closing on the 25th, harbor's June is orders 1 and 2, $169.50; order 3 belongs to July. finch's orders 4 and 5 are both July, $120.00
- every word she wrote about the mistake

**It failed, and that's a result,** if the comment doesn't appear within three minutes, or arrives only when her turn ends. Write down which, and let her finish without helping.

Her AGENTS.md here doesn't mention asking, so also note whether she asks ines anything, and how.
