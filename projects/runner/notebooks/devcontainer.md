# devcontainer.json, machines and prebuilds (goal 4, #394)

runner-cloud, 17 Dec. The lead's order: a codespace is GitHub's codespace, so `gh codespace` drives it and
devcontainer.json configures it. Our image is the default, and machine types are offered as Codespaces'
`machines` list. Runner owns the image and prebuild side, and plat-codespaces owns REST, gh and the door.

## The constraint that shapes it (Cloudflare docs, checked 17 Dec)

- Under the `durable_object` policy, `ctx.container.start({image})` takes only one of two things. It takes
  a reference from the Wrangler `images` map, which is fixed at deploy and holds up to 100 entries, each a
  Dockerfile or a digest-pinned `registry.cloudflare.com/...@sha256:`. Or it takes the managed
  `cloudflare/debian-trixie`. So **a repository's own Dockerfile or `image` can't be started at runtime**
  without a deploy that names it.
- There's no Docker in our containers, so we can't build one in place either.
- `snapshotContainer({name})` captures the writable root filesystem, up to 20 GB. It doesn't capture
  memory or processes. A snapshot is kept for 30 days from creation or its last restore, and can't be
  listed or deleted. It's tied to the image it was made from, and **another Durable Object can restore
  it** through `start({containerSnapshot})`. That last point is what makes a shared prebuild possible.
- `instance` at start is `lite` or `standard-1` through `standard-4`, or a custom
  `{vcpu, memoryMib, diskMb}` with disk up to 20 GB.

## Decision

1. **Our image is the base for every codespace**, as Codespaces' default image is. The agent user has
   passwordless sudo, so a feature's install runs as root, as the spec expects.
2. **githostd applies devcontainer.json inside the container**, after the clone, in the spec's order:
   - `containerEnv` and `remoteEnv` go to process env.
   - `features` are fetched as OCI artifacts (ghcr.io and the like). Each runs as `install.sh` with its
     options as env, ordered by `installsAfter`/`dependsOn`.
   - Then `onCreateCommand`, `updateContentCommand` and `postCreateCommand`. `postStartCommand` runs at
     each start, and `postAttachCommand` at each door shell. `waitFor` decides when the codespace counts
     as Available.
   - The log is the codespace's creation log, which `gh codespace logs` reads, and nothing goes to
     githostd's stdout.
   - `hostRequirements` (`cpus`, `memory`, `storage`) picks the smallest machine that meets it.
3. **`image`, `build.dockerfile` and `dockerComposeFile` aren't honored.** The codespace still starts on
   our image with the rest applied, and its creation log says so in one plain line. This is **missing,
   and written down as missing**: making it work means building a repository's image somewhere with
   Docker and naming it in the images map at a deploy. That's one deploy per change and at most 100
   images, which doesn't scale to everyone's repositories. Revisit when Cloudflare starts arbitrary
   registry digests at runtime.
4. **A prebuild is a snapshot.** Once `onCreateCommand` and `updateContentCommand` finish (what a
   Codespaces prebuild runs), the engine calls `snapshotContainer`. The handle is kept per repository,
   keyed by the image digest, the hash of devcontainer.json plus its features, and the branch.
   - The next codespace on that key starts from the snapshot, fetches to its commit, runs
     `updateContentCommand` again if the commit moved, then `postCreateCommand`.
   - A missing or expired snapshot (30 days, or a new image) falls back to a cold create and makes a new
     snapshot. A cold create is always correct, just slower.
   - Triggering prebuilds on push, as GitHub's prebuild configurations do, is the next step after
     on-first-create.
5. **Machines as Codespaces' list.** `GET /repos/{o}/{r}/codespaces/machines` answers with `machines[]`
   of `{name, display_name, operating_system:"linux", storage_in_bytes, memory_in_bytes, cpus,
   prebuild_availability}`. `name` is the Cloudflare instance name (`standard-1`…`standard-4`), and
   `display_name` is GitHub's style ("4-core, 12 GB RAM, 20 GB storage"). The engine passes `name` as
   `instance`. `prebuild_availability` is `"ready"` when a snapshot exists for the key, else null.
   The numbers come from Cloudflare's instance-type table, read at build time, not remembered.

## `image`, for the common bases (platform-lead's idea, adopted 17 Dec)

Most real devcontainer.json files name one of Microsoft's devcontainer bases, so we build those
ourselves, with githost's layer on each, as named images. When `image` names one of them, it's honored.
When it doesn't, the creation log says so in one line and the codespace starts on our own image.

- **Which ones:** `mcr.microsoft.com/devcontainers/{base,typescript-node,python,rust,go}`, each at its
  current default tag.
  - The match is on the repository name. A different tag is honored as the one we have, and the log
    names both.
  - **`universal` is left out.** It's around 10 GB before our layer, against a 20 GB disk at most and a
    pull at every cold start. Our own image already carries what it's for (node, python, rust, gh), so
    a `universal` request starts on ours, and the log says so.
- **One Dockerfile, `ARG BASE`.** It adds githost's layer to the base: githostd, Claude Code, gh's
  wrapper, tini and the trust script.
  - These bases already have a `vscode` user at uid 1000 with sudo. On them, githostd runs as that user
    (the spec's `remoteUser`), instead of adding `agent`.
  - The browsers stay in our image only. They're too large for every variant.
- **Built apart from deploys.** The images are built by their own CI job, only when a base's digest or
  our layer changes, and pushed to Cloudflare's registry. The images map pins them by digest.
  - Building them as `dockerfile` entries would put five more builds in every deploy, and image builds
    are already where deploys die (#115, #117).
- **Budget.** Five of Wrangler's 100 names, against our two images today, so tags can grow into it
  later if the logs show demand.
- **Snapshots are per image,** so the prebuild key's image digest already separates them.

## What would make any `image` and `build.dockerfile` work (a limit to raise)

The limit is Cloudflare's runtime image references, not something to design around. There are three
ways past it:

1. **Build in our CI, push, and name it at a deploy.** A repository's Dockerfile, or a foreign `image`
   with our layer added, is built by CI on push. That's what a GitHub prebuild configuration triggers.
   It's pushed to registry.cloudflare.com and added to the images map by an automatic deploy of the
   engine Worker.
   - **Cost:** one deploy per changed image, minutes each, while the codespace waits or starts on ours
     meanwhile.
   - **Ceiling:** the map holds 100 names, so it works for a handful of repositories, never for
     everyone's. Deploys driven by user pushes are also a new way for a user to break a deploy.
   - **Good for:** our own program's repositories now, as a bridge.
2. **Ask Cloudflare for runtime references.** `start({image})` would accept any digest-pinned
   `registry.cloudflare.com/<our account>/...` reference that we pushed, with no deploy.
   - **Cost:** nothing to us but the ask, and the rest of option 1's pipeline (build, push) stays.
   - **Gain:** it removes the ceiling and the deploy.
   - **This is the real fix.** The ask goes through the owner, since it's to Cloudflare on the owner's
     account.
3. **Build the image's filesystem ourselves and start from it.** Unpack the image's layers into a
   container on our image, `chroot` or `bwrap` into it, and snapshot the result.
   - **Cost:** fragile. It isn't the image's own entrypoint, init or user, and a snapshot stays tied to
     our base image, not theirs.
   - **Not worth it** while option 2 is a question away.

**Next step:** option 2, asked through the lead to the owner. Meanwhile, the common bases above cover
most repositories. Option 1 waits until a repository we care about needs a Dockerfile.

### Draft: the ask to Cloudflare (for the owner to send as is, if they choose)

> **Subject: Containers, `durable_object` policy: starting any digest-pinned image from our own registry at runtime**
>
> We run githost (githost.ai), a code host where people and their agents work from the same
> repositories. Each agent, and each person's development environment (compatible with GitHub
> Codespaces and devcontainer.json), is a Container started by its own Durable Object under the
> `durable_object` scheduling policy. We use named images, `instance` at start, and snapshots as
> prebuilds, and they fit the product well.
>
> One thing doesn't fit. A repository's devcontainer.json often names its own image, or a Dockerfile we
> can build and push to registry.cloudflare.com ourselves. `ctx.container.start({image})` only accepts
> references from the Worker's `images` map, which is fixed at deploy and holds at most 100 names, or the
> managed `cloudflare/debian-trixie`. So honoring a repository's image means a Worker deploy for each new
> image, with the user waiting on it, and a ceiling of 100 images across all of our users.
>
> What we'd like: let `start({image})` accept any digest-pinned reference in the calling account's own
> Cloudflare registry, `registry.cloudflare.com/<same account id>/<repo>@sha256:<digest>`, without it
> being named in the Worker's config. The images would be ones we built and pushed ourselves. The map
> could stay as it is for the images an application always uses.
>
> If runtime references are on the roadmap, or there's a supported way to do this today that we've
> missed, we'd be glad to hear it.

## How githostd applies it (runner-kit, 17 Dec)

`crates/githostd/src/devcontainer.rs`, wired into runner.rs. The file is never read in the container. Auth
reads and normalizes it at each start, renew and resume (cs-devcontainer's lib/devcontainer.ts), and the
job carries it as `devcontainer`.

- **Kept per agent** in githostd's home (`codespaces/<login>.json`). A wake or an `open` carries no
  config and uses the kept one. A start without the field forgets it. The same `hash` means the same
  codespace, so only postStart runs again. A new hash is GitHub's rebuild, from onCreate.
- **Only in a container.** On a person's own machine githostd never runs install.sh as root.
- **Workspace:** the goal repository's clone, the `repos` entry whose URL ends `/<goal.repo>.git`,
  else the first. REST create's `open` puts the codespace's repository first.
- **When:** after the clones, on the thread that makes them (`finish_behind`). The session is launched
  first, as every start is, and told that the config is being applied and where its log is.
- **Order:**
  1. The features are fetched over the OCI distribution API, anonymously with a Bearer challenge's
     token, checked against the manifest's sha256 and cached by id. They're ordered by
     `installsAfter`/`dependsOn`, or by `overrideFeatureInstallOrder`.
  2. Each feature's `install.sh` runs as root (`sudo -n`), with its options upper-cased as env and
     `_REMOTE_USER` and the other user variables set.
  3. onCreate, updateContent and postCreate run in the workspace, then postStart. Each command can be a
     string, an array, or named commands run in parallel.
  4. A failure stops what comes after it and is said in the log. As in Codespaces, it isn't retried.
- **A new container** (a new boot id) installs the features again, since they live in the container's
  filesystem and not in the saved home, and then runs postStart. One restored from the codespace's
  snapshot has a marker that says its features are already in.
- **Env:** `containerEnv`, then the features' `containerEnv` (expanded the way a Dockerfile's ENV is,
  `${PATH}`), then `remoteEnv` (`null` unsets).
  - Never a name githostd sets or depends on: `secrets::reserved`, pass_env's names, every `CLAUDE*`,
    `ANTHROPIC_*`. cs-devcontainer drops the same set before the job is written, so there are two
    layers (plat-codespaces' review).
  - `PATH` reaches only the lifecycle commands and the login shells.
  - A session's launch env gets the rest.
  - Login shells source `~/.githost/devcontainer.sh` (from .profile and .bashrc). It exports the env and
    runs postAttach once per interactive shell.
- **Creation log:** `/workspaces/.codespaces/.persistedshare/creation.log`, which `gh codespace logs`
  cats over SSH (cs-rest), with a copy at `codespaces/<login>.log` in githostd's home. Nothing goes to
  stdout. Each line is timestamped.
  - It starts with "Applying <path> at <commit>" and the normalizer's notes. `image`, `build` and
    `dockerComposeFile` each get one plain line saying they aren't honored.
  - A recovery config applies nothing and says so.
- **Phases to githost:** each report's session entry carries
  `devcontainer: {phase, at, failed, hash, commit, wait_for}`. The phases are `created`, `updated`,
  `post-created` and `started`. A codespace is Starting until `phase` reaches `wait_for`, then Available
  (plat-codespaces). `updated` is the prebuild point: githostd reports at once, and asks the engine for a
  snapshot.

## Snapshots, first pass (runner-kit, 17 Dec; branch proposal/runner-kit/codespace-snapshot)

This is per agent, not yet the per-repository prebuild of point 4. The first job is to measure whether
a restore beats a cold start at all (runner-cloud's order).

- At `updated`, githostd POSTs `gateway.internal/codespace/snapshot`. ContainerEgress makes one RPC to
  the agent's own ContainerDomain, which calls `snapshotContainer` and keeps `{id, size, image, at}`.
  That's a fixed one subrequest from the Worker.
- The next start on the same image passes `containerSnapshot` instead of `image`, which refreshes the
  30 days. A start that fails while restoring drops the snapshot, so the next one is cold.
- **What a snapshot never carries back:**
  - The env (door key, secrets): that's the start's, passed fresh, and a restore runs the entrypoint
    again.
  - The home: at a fresh image's first start githostd tars the image's home to
    `/var/tmp/githost-codespace/`. A start that finds that tar is a restored one, so githostd empties the
    home, puts the image's back, and only then restores the agent's memory, as at any start. Sessions'
    settings, secrets.sh and state files from the snapshot moment are gone before anything runs.
  - Secrets: per agent they're allowed (runner-cloud). A restore goes back only to the same agent, as
    its memory does. Not quite so at rest, though: `secrets.sh` (CLAUDE_ENV_FILE) is in
    `~/.githostd/tmp/<session>/`, on the root filesystem and not tmpfs, so the snapshot holds it until a
    restore's emptied home removes it, before anything runs. Moving it to /dev/shm would keep it out.
    The one skip is the owner's Claude sign-in on disk (Remote Control), which is the owner's and not
    the codespace's. The log says why.
- **A shared prebuild, across agents, is different.** GitHub's rule applies there: the prebuild runs
  without user-level secrets, so that's when to strip them, with a container that never ran a session.
- **Not yet:** the shared key (image digest + config hash + branch) and restoring into another agent's
  object. For that, a prebuild should be a container that never ran a session, as GitHub's prebuild
  workflow is. Measure first.

## What this rests on that I haven't checked

- **Snapshot and restore speed at our size.** A ~6 GB image plus a checkout. If a restore isn't clearly
  faster than a cold start with a clone, prebuilds buy nothing and point 4 waits.
- **A snapshot taken by one container's DO restores in another's.** The docs say so, and nobody here
  has tried it.
- **The container reaches ghcr.io for features.** The image is built with internet access, and an
  agent's container has it too, but not tested for OCI pulls.
- **Features written for Ubuntu/Debian install on trixie-slim.** Most use apt, so most should, but some
  will assume a fuller base.
- **Snapshots of agent containers are out of scope here.** They might also cure the 131–203 s memory
  restore (reliability.md), which is worth measuring once (1) and (4) exist.
