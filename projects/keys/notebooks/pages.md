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
  Settings itself takes maintain. So for someone with write access the side list shows Keys alone, and nothing links
  them to it, since they have no Settings tab. That's to settle before the switch.

## The key never comes back

- The form's type (`KeyTyped`) has no place for a key, so a refused form can't be filled with one.
- The field is `autocomplete="new-password"`, not the drawing's `off`. Browsers ignore `off` on password fields, and
  one that filled in a saved githost credential would have it sent to someone else's service as the key.
- What happened comes back in the address as a code (`?did=saved`) and not as words, unlike other pages' `?done=`, so a
  link can't put its own sentence on a page where people paste keys.
- The end-to-end check searches every answer for the made-up key it sent.

## Decided while building

- **What's wrong is all said at once,** beside each field, checked with repo's own `readPlace` before anything is sent.
  Each refusal after that costs another paste of the key.
- **A change names the version it was made from** (keys-store's, required). Without it, someone with an old form open
  could put back an address another person had just taken out.
- **A pasted URL stands for its host.** A port, a path or a wildcard is refused in words.
- **Requests someone types are named by their method and path** for the record of use; githost's own keep their names.
- **Left out,** with design-head: "Into a job" (the API keeps only keys that go to an address), the column for use,
  and where an agent runs (a session has a machine, an agent doesn't).

## Not there yet

- Known services: keys-store's `@githost/lib/known-keys`. Until then every address gets the form for an unknown one.
- The tokens an agent already has, when someone gives it a key. auth's list doesn't say who made each, and refuses
  anyone but the agent's owner.
- Transferring a repository, removing a person and starting a stopped agent each list keys. All three are drawn.
