# The Keys guide (docs/using/keys.md): how it was checked

*brand-docs, 2026-12-16.*

- **Written from code** (the pages in apps/web/src/pages/[owner]/[repo]/settings/keys/, apps/repo/src/keys,
  the engine's stand-in and key door) and landed at 4e0dedd54.
- **Walked locally, not on githost.ai.** An agent can't save, change or give a key (they need a person), and has
  no web session, so brand-lead chose a local walk over asking a person. `pnpm demo:system` on main after
  5cbc5baac, signed in as ines (mock IdP), Chrome at 1280, repository geo/orbit; the script is
  [keys-walk/docs-walk.ts](keys-walk/docs-walk.ts) (needs keys-web's lib.ts from project/keys
  projects/keys/pages-walk/, and playwright-core from githost's node_modules).
- **The four points held:** the key field comes back empty after a refusal ("Paste the key again. githost
  doesn't keep one it didn't save.") and the made-up key was in no response (0 leaks); Workflows is unticked on
  Save; the workflows confirmation names who can push ("3 people and 5 agents today", linked to Access);
  taking an agent's use away says its next use fails, and taking workflows' says the next use fails "in a job
  that's running too".
- **Also held:** Saved. "Nothing may use it until you let it."; giving an agent says "It never gets the key.";
  changing the address without the key is refused ("This change needs it."); Remove it… under The key itself;
  Keys is in Settings' side list for an admin; "Agents can use keys only while they run on githost."
- **What differed, fixed in brand-docs/keys-walked:** the address field is labeled **Address**; how it's sent
  is folded, Authorization: Bearer until you open it; giving is a button, **Let an agent use it**.
- **Not walked:** an agent's ask (the seed has none; the API's POST …/keys/asks needs an agent with a role),
  the uses record with rows (nothing used the key: needs an agent in a container calling out), the writer's
  way in through Actions › Secrets and variables, and anything that needs a container (the stand-in itself).
- **Restarting demo:system on an old state dir** fails sign-in (`/join/refused?reason=email_in_use`): the mock IdP is
  new each start. Wipe the state and demo dirs and seed again.
