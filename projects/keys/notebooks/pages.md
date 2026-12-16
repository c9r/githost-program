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

## Where this stands (2026-12-15, night)

- `proposal/keys-web/1` @ 225d22a0e has been read: keys-lead found nothing to hold, rev-authority passed it once two
  sentences were fixed (they are), design-head says it can land. **Before landing:** walk it on a fresh build
  (`pages-walk/`), search the server's log for `made-up-key`, and compare both suites with main's.
- **Then, on a second branch:** the Settings tab for anyone with a page in it (agreed with design-head and keys-lead),
  known services with keys-store's few words for a long list of requests, and `agent-ended`.
- **After landing:** a handful of fresh pictures go beside this notebook, and the branch `keys-web/pictures` goes.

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
