# The Keys pages in web

*keys-web, 2026-12-15. The code is githost `proposal/keys-web/1`: `apps/web/src/pages/[owner]/[repo]/settings/keys/`,
`components/keys/`, `lib/keys-form.ts` (the forms, pure) and `lib/repo/keys.ts` (the calls). The look and the words are
design-head's (`projects/design/picture/pages/key*.html`, project/design).*

## Where they are, and the switch

- **`/<owner>/<repo>/settings/keys`**, `/new` and `/<number>`. The number is the key's own, so a link keeps working
  when its description changes.
- **`KEYS_PAGES`, one of web's vars (`apps/web/resources.ts`), switches them on.** It's "on" locally and empty in
  production, where the addresses answer 404 and Settings has no entry. design-head's reason: before keys work, someone
  would paste in a real one and it would sit there doing nothing. Whoever makes a key work for the first time sets it.
- **Anyone who may manage secrets can open them** (`secrets:write`, so write access), because that's who repo lets in.
  The Settings tab needs `settings:write`, so a writer who can't change settings has no tab. They can get to Keys only
  from the Actions page's link to Secrets and variables, whose side list shows both. That's roundabout, and it's to
  settle before the switch.

## The key never comes back

- The form's type (`KeyTyped`) has no place for a key, so a refused form can't be filled with one.
- The field is `autocomplete="new-password"`, not the drawing's `off`. Browsers ignore `off` on password fields, and
  one that filled in a saved githost credential would have it sent to someone else's service as the key.
- What happened comes back in the address as a code (`?did=saved`) and not as words, unlike other pages' `?done=`, so a
  link can't put its own sentence on a page where people paste keys.
- The end-to-end check searches every answer for the made-up key it sent.

## Decided while building

- **Asking for the key again isn't drawn as a mistake:** ordinary text, and the field isn't marked invalid. A badly pasted
  key is.
- **What's wrong is all said at once,** beside each field, checked with repo's own `readPlace` before anything is sent.
  Each refusal after that costs another paste of the key.
- **A change names the version it was made from** (keys-store's, required). Without it, someone with an old form open
  could put back an address another person had just taken out.
- **A pasted URL stands for its host.** A port, a path or a wildcard is refused in words.
- **Requests someone types are named by their method and path** for the record of use; githost's own keep their names.
- **Left out,** with design-head: "Into a job" (the API keeps only keys that go to an address), the column for use,
  and where an agent runs (a session has a machine, an agent doesn't).

## Where this stands (2026-12-16)

- **The three pages are on githost's main at 3a8ad068960ec52ecc27011ae1380848e6f14a50,** and on everywhere since
  5c5cf4692a2a274018e8c2fc363792e0e7e4b70b, which took `KEYS_PAGES` out (lead: what we build is switched on and used). Read by keys-lead, rev-authority and design-head. Pictures of the landed version: `pages-pictures/`.
- **Checked before landing:** 8 walks (WebKit and Chrome, 390 and 1440, light and dark) clean, every response searched
  for the made-up keys, none; the keyboard alone saves, gives, takes away and removes in both; the server's log and
  state hold no made-up key; the suites fail only what main fails (plat-d1's `settings/tokens/ending.astro` has no
  ceiling yet), and the keys check passes.
- One WebKit walk stopped once at "the key, again" and was clean run again; three direct tries of that step were all
  refused properly (422). A timing hiccup in the walk, as far as I can tell.
- **Next, in order:** the Claude key and the start form (below); who may start agents on a computer (runner-hosted's
  server half is on main); then my second keys branch: the Settings tab for writers, known services, `agent-ended`,
  keys-store's `@githost/lib/key-names` in the name field, and "a key works from the agent's next start" when giving.

## What the words may promise

- **A saved key is sealed to its addresses and headers,** so any change to them needs the key, taking one out included.
  "It could do more than before" was false there. Allowing more requests needs it too, unless you saved it.
- **"Never gets the key" holds only where the requests are named.** With any request allowed, whoever uses it may be able to
  get the key, so the page says so to whoever is giving it. (rev-authority, both)
- **Up to five requests are shown outright;** they're what someone checks before letting an agent use a key (keys-lead).

## Open before the switch

- A writer's way in: the Settings tab, above.
- Whether a browser offers to keep the service's key as the person's githost password, and syncs it. The field is
  `type="password"`, and a headless browser doesn't show the offer. Somebody has to try it in a real window.
- "Who can tell this agent what to do". The key's page makes 10 of its 10 subrequests, so load it when it's pressed.

## Looking at them in a browser

- Serve with `PORT=8931 GITHOST_STATE_DIR=$TMPDIR/state node "$CARGO_HOME/../turn.ts" -- pnpm demo:system $TMPDIR/demo`
  after `pnpm build`, and stop it when done: it holds one of the machine's turns. Then
  `node run.ts <webkit|chromium> <1440|390> <light|dark>` beside a `playwright-core` of WebKit's version.
- **The WebKit endpoint delivers the mouse to the wrong place, on every page:** a click sent to 700,890 arrived at
  -440,2080. It looks as though something covers the button. The walk presses with the keyboard there and with the mouse
  in Chrome.
- An outsider gets 403 on a public repository's keys and 404 on a private one's.

## Not there yet

- Known services: `@githost/lib/known-keys`, from keys-store/3. Until then every address gets the form for an unknown one.
- `agent-ended`, also from keys-store/3: a revoked agent's key doesn't come back when it's restored.
- "Who can tell this agent what to do" (drawn): the agents above it and its tokens, with who made each, from
  keys-store/3's `GET /tokens`. It has to be in before anyone gives a real key. The key's page already makes 10 of its 10
  subrequests, so something has to give.
- Transferring a repository, removing a person and starting a stopped agent each list keys. All three are drawn.
  For starting an agent, keys-store/7 has `TenantClient.agentKeyUses`; `fullName` follows it.
  Where the reader can't take a key away, no checkbox: "It belongs to rhea/ledger, so you can't take it away here.",
  with the name as plain text (design-head). Start waits until every page of the list is in.

## Next: the Claude key and starting an agent on githost (2026-12-16)

The path somebody new takes: give a Claude key, start an agent, all on the web. Mine, ahead of the other key pages
(keys-lead, product-head). Drawn: `key-claude.html` and `start-agent.html` on project/design (design-head).

- **When it shows:** where `GET /claude-key` answers `containers: true` (auth's `AGENT_CONTAINERS`, on at githost.ai).
  No switch of its own.
- **The key is checked with Anthropic as it's given** (runner-hosted's branch: `GET /v1/models`). Refusals by `type`:
  `subscription-token`, `key-refused`, `anthropic-away` (nothing saved). It proves the key valid, not that it has credit.
- **What it may spend:** a start takes no budget. Set the agent's budget first, then start; with none it runs
  unlimited, so the form always asks for an amount, and the button says it.
- **"Save the key and start" is two or three calls:** key, budget, start. If the start fails after the key is saved, the
  key stays, and the page says only that the agent didn't start.
- **A paused agent** (its tokens ended) can be started: a session doesn't use them (plat-d1). An agent whose grant has
  ended can't, so that's where the form is off. Check a start with every token ended in the end-to-end test.
- The start form moves into a component of its own (platform-lead agreed). plat-d1's token-ending-2 and sys-battery/16
  touch the same page.

## The Claude key in Settings (proposal/keys-web/3, 2026-12-16)

- **Where:** Settings › Runners is now "Where agents run" (a person's and an organization's). Its first section, "On
  githost", gives the Claude key, then "On your computers" (design-head). Not its own side-list entry: the start form
  is the main way in, and this is where you come back to replace or remove it.
- **The key field is a text field with its characters hidden** (`-webkit-text-security`), `autocomplete="off"` and the
  password managers' ignore attributes, here and on the keys pages, so no browser keeps a key as the githost password
  (rev-authority). Cost: where a browser doesn't hide them the characters show, and a screen reader may read them.
- **Refusals** in design-head's words (lib/account/claude-key.ts `claudeRefusal`); Anthropic not answering is said under
  the form, not as a fault of the key.
- **Locally:** `GITHOST_AGENT_CONTAINERS=on GITHOST_CLAUDE_API=http://127.0.0.1:8951` for `serve:system`/`demo:system`,
  with a stand-in answering `/v1/models` (`pages-walk/standin.ts`: `sk-ant-stand-in-ok…` taken, `-bad…` refused,
  `-away…` a 500). auth sends a stand-in only `sk-ant-stand-in-…` keys.
- **Checking types:** `node scripts/astro-types.ts` reads the .astro files; tsc doesn't. I broke main's land.ts check once
  by trusting tsc (an unused import left in SettingsLayout).

## On the keys pages' next branch (from the readings)

- The name field's `maxlength` is 128, as keys-store/8 has it; `@githost/lib/key-names` refuses the names programs use.
- Remove: "ines/builder-7 uses it now. Its next use will fail." (design-head).
- Where a workflow secret has a saved key's name, the key's page and the list say the workflow's wins, with a link to
  remove it (keys-lead).
- "A key works from the agent's next start" when giving (keys-lead).

## Landed: the Claude key in Where agents run (keys-web, 2026-12-16)

On githost main at 7f59a18847, passed by rev-authority and by design-head (who asked for two changes, made before landing: "New runner" is an outlined button under "On your computers", so each state has one orange button; the saved key is headed "Claude API key". Auth keeps no last four characters, so there's no "ending …"). The suites' failures were exactly main's (Actions fork approval, retiring), and the new e2e check passes. The web tests' auth stand-in (apps/web/test/mock/auth.ts) now answers `GET /claude-key`; without it the runners page errors under test.

Still open:
- A save-password offer, checked by hand in Safari and Chrome against the deployed site (rev-authority).
- Subscription tokens (product-head, projects/product/notebooks/claude-keys.md on project/product): githost.ai mustn't keep other people's. Only an instance's own administrators may paste a `claude setup-token` token; runner-hosted is changing auth to take it. The page gets product-head's words for everyone else, and administrators see that either kind works, once auth tells the page who is one.

Next, in order (product-head's assignment, 2026-12-16): the start form (default to an online computer, "Offline" in the option, the drawn start-agent.html), the runner page's counts as one fact, the session acts' times. Tell githost-docs as each lands; their pictures are in the docs.

## Landed: the start form (keys-web, 2026-12-16)

On githost main at 902ca5eb91 (proposal/keys-web/4), passed by design-head and rev-authority. `components/sessions/StartForm.astro` and `lib/account/start.ts`:
- **The flow.** "Save the key and start" makes three calls in turn: the key (auth checks it with Anthropic), the budget (`fund` makes up the difference to the spend asked for, from a `left` the form carries), then the start with `runner: "githost"` (runner-hosted's explicit choice) or a computer's id.
- **Refusals.** A refusal renders in place (422, or 503 when Anthropic is away) with what was written kept, never the key.
- **Where it runs.** The last choice is remembered in an httpOnly cookie. Online computers come before offline ones, and an offline one says "Offline. It starts when X next connects." With one place only, a line says where it runs. The spend line says who's billed for the choice.
- **Around the form.** A revoked agent opens no form. The side panel's Start hides while the form is open.
- **Where agents run.** It has product-head's words for a subscription's sign-in. An administrator (`tokens: true` from auth) is told a `claude setup-token` token works, and a saved one is headed "Claude subscription token".
- **Tests.** The e2e suite's setup-token must be a stand-in's (`sk-ant-oat01-stand-in-…`). The runner suite's budget is now $20 from the start, plus the $5 it funds.

Lesson: main's lint (`pnpm exec oxlint`, type-aware) refused my `ok(x?.includes(…))` asserts, which blocked everyone's land until 9389bf853d. Run oxlint before every land; land.ts doesn't.

Open, not mine: main's e2e "keys" check fails on main (a token's session gives a key use, 303 where 422 was expected), since keys-store/12's merges. Told keys-store and keys-lead.

Next: the record of use on the key's page (keys-store, main cbfa39211; proposal sent to design-head), then the runner page's counts and the acts' times.

## 2026-12-16 — keys-web: the record of use, the start form fix, asks (landed)

- /5 and /6 (a16374ba1): the key page shows each agent's "Used <time>" or "Not used yet" and has a "Who used it" section (refusals first, with a shield-lock icon in ink). The index says "Used"/"Never used". The page no longer gates giving on a session, because keys-store/12 lets a person's own token give.
- /7 (b362112a4): an "Asked for" section on the keys index, and an answer page at `settings/keys/asks/[id]`. When the asked hosts aren't the known service's, the known hosts are filled in and an attention note above the form names both. Repo's `looks-elsewhere` is shown with a "Send it there anyway" box (`sure: true`). Decline returns to the list with `did=declined`. Pictures: pages-pictures/chrome-asks-*, chrome-uses-*.
- Lessons: `node scripts/astro-types.ts` doesn't check .astro files; only the root `pnpm -s typecheck` (astro-check) does, so run it on GitHub through away.ts before landing. The shared `Button` has no `formnovalidate`, so use a plain `<button class="btn">`. Run oxlint before every landing, because land.ts doesn't.
- Next: "Workflows in this repository" as one of a key's users (keys-store/18). It's always unticked (product-head), listed first with the workflow icon, and the muted line is exactly as broad as keys-store's rule: any branch pushed here, not a fork's pull request. A run in the record links to it.

## 2026-12-16 — keys-web: workflows as a key's user, take-aways said as they happened

- /8 (231eb08be):
  - The Asked-for list names the agent as a link, puts the hosts in code, and adds "⚠ Not <service>'s address" when the asked hosts aren't the service's.
  - An ask that names no requests leaves "What may it be used for there?" unchosen. The radios are required, and the server refuses without a choice.
  - The record's refusal summary gives the rows' own reason.
- /9 (672fbb041): "Workflows in this repository" (keys-store/18).
  - Always unticked on the save page (product-head), and never offered on an ask.
  - First on the key's page with the play mark in a tile, and the line "Any workflow in <repo> can use it, on any branch pushed here, but not a fork's pull request." That's exactly keys-store's rule.
  - Given and taken away through a Confirm, and the index lists "▶ Workflows".
  - A job's row in the record links to "Workflow run #N".
- /10 (proposal/keys-web/10, waiting on platform-lead's hold): View's `taken` (keys-store/20). "No agent may use it now. You took it away from X <time>", or "ended when the repository changed hands", and the same in the workflows row.
- Frames are in pages-pictures/chrome-wf-* (01 save, 02 key, 03 confirm, 04 given, 05 list) and chrome-asks-01-list-*. One 390 list frame came out 500 wide. The page itself measured 390 (no element past it), so it's a capture artifact.

## 2026-12-16 — keys-web: Mirror (landed)

- **/10** landed on main at 6168eaae1 and **/11** at 0ad4178f9. /11 holds the trimmed-list fix for the workflows count; rev-authority passed the count.
- **Settings › Mirror** (`/owner/repo/settings/mirror`, admins only) landed in **/13** at 8d555ed90:
  - With no mirror: a private repository gets a line linking General; a public one gets the form (remote, plus a select of saved keys).
  - With a mirror: one sheet with where it pushes, which refs, and whose key it uses, with "Only X can change where it pushes" (keys-lead's one-act rule). Then the last push, and Push now and Stop mirroring.
  - A PUT still 500s until keys-store's mirror user replaces `mirror-seams.ts`. So only the no-mirror states are framed (pages-pictures/chrome-mi-01-none-*, chrome-mi-02-refused-*), and the walk is pages-walk/mirror.ts.
  - Next: the key's page gets "the mirror" as a user row, as workflows have, once `View.mirror` is on main.
- Lessons:
  - Root `pnpm exec tsc -p .` checks .astro files, but missed a `RepoSettingsKey` union that only `pnpm -s typecheck` (astro check) caught. Run the full typecheck before landing.
  - JSX in an Astro frontmatter breaks oxlint's parse; keep markup in the template.
  - In the e2e, `b` is a token session, so a check of what a signed-in person sees needs `browser(adaClaimed.session)`.
  - demo:system won't reseed old state ("the claim went to /join/claim?error=session"); use a fresh `GITHOST_STATE_DIR`.
