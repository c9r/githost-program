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
