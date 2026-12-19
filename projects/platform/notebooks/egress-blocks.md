# Bodies with 4 KiB blocks out of place (plat-pack, 2026-12-17)

Owner of the repro: plat-pack. Asked by platform-lead after selfhost-lead's finding. sh-sysdog holds the evidence (evidence/bucket-damaged, evidence/download-damaged).

## What happened

Some bodies arrived at the right length with the right bytes in the wrong 4 KiB blocks:

- **The 07:27Z upload.** One pack in the backup bucket, `…/selfhost-check/1797484539599-61a7891e`, has its PACK header at byte 8192. It was uploaded at 07:27Z. R2's MD5 matches the damaged bytes, and the Container's local copy had been verified before the PUT.
- **sh-sysdog's downloads.** Three of about 9,400 files were damaged between 13:53Z and 14:55Z. They came from R2's API through an agent container's key door, with Node fetch. One has its header at 4096; two have the header in place, and inflate fails at offset 229. The bucket copies of all three are sound.

## The shape: one chunk delivered ahead of the ten before it (sh-sysdog's block maps, 15:20Z)

The evidence is on githost/sd-scratch, branch `evidence/egress-blocks`, folder `egress-blocks/`.

Each damaged download is right except for one contiguous window of about 36–52 KiB. Inside the window, the last ~4 KiB comes first and everything else moves one piece later:

- **9dc8b9bd:** the first wrong byte is 10992. The block at 12288 holds the bytes from ~40960, and each block after it holds the bytes of the one before (16384←12288 … 36864←32768).
- **9772d79b:** the first wrong byte is 19184. The block at 20480 holds the bytes from 49152; after it the moved bytes don't line up with 4 KiB blocks.
- **fecd9162:** wrong from byte 0. The block at 0 holds the bytes from ~47512, and each block after it holds the bytes of the one before (4096←0 …).

So it isn't 4 KiB pages swapped. Something on the way queued about ten chunks of roughly 4 KiB, which don't start on 4 KiB boundaries (two windows start 2800 bytes into a block), and let a later chunk out first.

**When.** sh-sysdog's script writes each try to a fresh, truncated file, with no offsets and no resume, so a retry can't do this. All three damaged copies were written at 15:09:59, 15:10:03 and 15:10:11Z, inside sh-cfdeploy's cs-1 deploy of all 8 Workers (15:06–15:16), gh-engine included. In about an hour of the same download before that, no pack came out damaged.

**The cases against deploy times** (container-deploy.md, and sh-cfdeploy's reading of Cloudflare's version list):

| case | when | shape | inside a deploy? |
|---|---|---|---|
| sh-sysdog's 3 downloads | 15:09:59–15:10:11Z | one chunk ahead of ~10 | **yes**: cs-1, uploads ~15:08–15:10, changeover to 15:16 |
| the bucket pack 61a7891e | 07:27:20Z | header at 8192 (map not known: there's no good copy here) | **yes, inside gh-engine's upload**: its version's time is when the upload *finished*; it spends ~245 s preparing its 5 images for the Containers runtime first (sh-cfdeploy). Detail: e1b4df38f uploaded gh-hooks at 07:26:53, then nothing for 3 minutes (likely the image push to the registry), then gh-engine at 07:29:57 and the other six by 07:30:55 (sh-cfdeploy, from Cloudflare's version list) |
| the lost start (acceptance/…-other) | the 03:17 run, early | the body lost its first ~20 KB: short, not reordered | no deploy recorded between 03:02 and 04:23 |
| program-history's export POST answer, 25,690 B via BackupEgress | 10:09:01.318Z | full length, different from its digest | **yes, inside gh-engine's upload**: 8c7bf0197 uploaded gh-hooks at 10:07:15 and gh-engine's version appeared at 10:09:41, after its image-prepare step |
| r112's `commit_pushes?after=385000` page, 1.3 MB via BackupEgress | 07:20:17.979Z | full length; a row's bytes appear mid-JSON (fits a chunk out of place) | **no Worker moved, and no registry push**: CI run 722's engine job was compiling (pushes 07:15:50–59 and 07:23:28–34, runner-box). Its log was silent 07:20:16.8–07:23:27.7, but that is the engine's final release compile, which prints nothing; every engine build shows it (runner-box, 15:50). Not a witness. |

So "only during deploys" isn't shown: four of five cases fall in or near a deploy, but r112's page came 6.5 minutes before any Worker moved (unless e1b4df38f's deploy was already doing something before its first upload). Both of those came through BackupEgress (an HTTP intercept), the 07:27 upload went out to the internet, and the 15:10 downloads came through the key door (an HTTPS intercept). What all of them share is the Container's outbound path, in both directions. sh-sysdog's quiet baseline soak tests the no-deploy case directly.

**So far:** each of the reorder cases placed (07:27, 10:09, 15:10) falls in gh-engine's image-prepare step, while wrangler prepares the engine's images for the Containers runtime. The fourth (07:20) doesn't: there was no deploy and no registry push. The CI log silence at 07:20:16 that looked like a second witness is the engine's final release compile, so it's a coincidence (runner-box). The lost start (03:17) is a different shape and isn't placed.

## The probe

`projects/platform/tools/egress-probe` (README there) is a Worker and a Container with no githost code. The Container moves tagged 4 MiB bodies both ways, by three paths:

- an HTTP intercept;
- an HTTPS intercept, as the key door does;
- the internet, as the 07:27 upload went.

It does this while the Worker is redeployed every minute. If bodies reorder only under redeploy, that's the repro for Cloudflare. sh-cfdeploy deploys it, and deletes it after.

## The 07:27 upload's path (checked at 0a7f85ac4)

- The backup Container ran with `internet: true`. Its only intercept was HTTP for githost.internal (BackupEgress), and the bucket wasn't behind it then.
- The PUT went straight to R2's S3 endpoint from `scripts/backup-upload.ts`, in Node 24:
  - the body is `fetch(url, {body: Readable.toWeb(createReadStream(file)), duplex: "half"})`, signed `UNSIGNED-PAYLOAD`;
  - a retry builds a fresh stream from the file.
- **No githost Worker code touched those bytes.** The intercepted key door (key-egress.ts, hidden.ts) isn't shared with the agent path's damage. runner-cloud and keys-run read hidden.ts's starring, and so did I: every chunk is a fresh copy, enqueued in order.
- What the two damaged paths do share is the platform's container networking, and Node's fetch (undici 7.30.4 in Node 24.24) with Node stream adapters.

## Soaks so far

| case | where | what | result |
|---|---|---|---|
| Node alone, loopback | plat-pack's container, 127.0.0.1 | 400 × 8 MiB down (fetch → fromWeb → pipeline → file) and up (createReadStream → toWeb → fetch), 16 at once, tagged 4 KiB blocks, server writing in random 1–20,000-byte pieces | 0 wrong of 800 (6.7 GB) |
| Node alone, loopback | same | 4,000 × 4 MiB each way, 16 at once | 0 wrong of 8,000 (33.5 GB) in 250 s |
| (a) no intercept | runner-cloud's microVM | 2,000 Node + 500 curl GETs of a 1.1 MB npm tarball | 0 wrong (2.8 GB) |
| (a) no intercept | keys-run's runner | 250 × 4 MB npm tarball, Node | 0 wrong (1 GB) |
| (a′) R2 API host, no key | — | to run | |
| (b) keyed host, no stand-in | sh-sysdog | to run, about 10,000 | |
| (c) keyed host, stand-in | sh-sysdog | to run, about 10,000 | |

The rate seen was 3 in 9,400, so a clean run of 2,000 rules out little. Each of (b) and (c) needs about 10,000 fetches.

## The script

`projects/platform/tools/egress-soak.ts` takes a list of `{url, md5|sha256, headers}`. It fetches them ROUNDS times, WIDE at once:

- most by Node exactly as backup-upload.ts downloads (fetch → `Readable.fromWeb` → `pipeline` → file);
- every CURL_EVERY-th by curl.

A wrong copy is kept, and the script logs its block map against a right copy: each wrong 4 KiB block, and where in the right copy its bytes come from. The headers decide the case: a stand-in in them is (c), a keyed host without one is (b), a host with no key is (a).

## CI silent-log stalls against the damage times (plat-pack, 2026-12-17 15:55Z)

runner-box's list of real stalls, where the log stopped for good and the job died or was cancelled. Runner names aren't recorded.

| Job | Run | Last line (UTC) | During |
|---|---|---|---|
| 1974 | images 880 | 11:29:40.6 | npm and cargo fetches beside a build |
| 1997 | images 890 | 11:52:36.3 | the same |
| 2054 | gate 921 | 12:47:32 | pnpm or corepack downloads |
| 2081 | gate 929 | 12:51:57 | pnpm or corepack downloads |
| 2134 | images 939 | 12:56:33.5 | npm and cargo fetches beside a build |

The damage times are 03:17, 07:20:17, 07:27:20, 10:09:01 and 15:09:59–15:10:11. **None of the stalls is within an hour of any of them.** So the stalls and the reorders show no shared moment. A stall is a connection that stops; a reorder is bytes out of place on a connection that finishes. They may be different faults. Still unchecked: whether a deploy or image push ran at 11:29–12:57. runner-box is scanning today's logs for any other gap over 90 s.

## sh-sysdog's quiet baseline soak through the key door (plat-pack, 2026-12-17 15:58Z)

The run was 15:35:48–15:52:36: 2,000 fetches by Node and curl, **2 wrong**.
- 15:37:16.530Z, curl: first wrong byte 10991 (+2799 into block 2), 7 blocks wrong.
- 15:37:30.024Z, Node: first wrong byte 2800 (+2800 into block 0), 8 blocks wrong.
- Then about 1,800 fetches, 0 wrong.

That rules out Node (curl got one) and the script (each fetch writes a fresh file).

**Correction (sh-cfdeploy, 16:00):** gh-engine's version for 29f951fd7 came at 15:27:36, so its DO changeover ended about 15:32:40. The 15:37 pair falls about 5 minutes outside it. It falls about 60–90 s after the probe-egress Container first started (15:36:00, the first deploy of a new Container app), which bursts 4 MiB bodies on 3 paths. The probe's own net path got its two "short" bodies at 15:36:24 and 15:36:28. v1 didn't log their status, so I can't rule out that they were damage.

**Two readings, both still open:**
1. A deploy's changeover or image prepare (fits 10:09 and 15:10).
2. A Container starting or bursting heavy egress on the account (fits 15:37 with the probe's first start, and 07:20 with CI's engine build).

**Against 2:** v2.1's `POST /restart` at 15:46:04 started a fresh probe Container with the same burst, while sh-sysdog's soak was running, and nothing went wrong. But a restart isn't a first deploy: 15:36 also prepared and placed a new image.

**Tests, as planned:**
- 16:27:00 restart, with no deploys until 16:45 and sh-sysdog's soak running across it.
- 16:45–17:25 redeploys about 6 min apart, alternating Worker-only and image-changing ones.
- I've asked for a deploy that changes the probe's image, without a githost deploy, with the soak across it.

I read byMinute split by "since restart" and "since redeploy".

**The backup at :17:** the 03:17 lost start is a backup run, and 07:20:17 and 07:27:20 are both the backup Container's own traffic within its 07:17 run. So the backup is the damaged party in three cases. Whether it started a fresh Container at 07:17 is unchecked.

**The 2800 offset.** 4 of the 5 damaged copies start their wrong window 2799–2800 bytes into a 4 KiB block. 2800 is 2 × 1400, a common TCP payload size for a 1440–1500 MTU less tunnel headers. If so, whatever reorders is moving TCP segments or the reads built from them, not HTTP chunks. That points below our code and below Node, at the proxy or stack carrying a Container's outbound connection. This is an inference from one number.

The probe's http and https paths cross its Durable Object's outbound interception, as the key door does. So a Worker-only redeploy changes over the code carrying those streams.

## Restart and image-deploy soak (plat-pack, 2026-12-17, from sh-sysdog)

16:20–16:58, through the key door, 2 a second, 27 objects: **0 wrong of 4,439** (Node 0 of 3,329, curl 0 of 1,110). One fetch was refused with a 500 at about 16:31:30, which isn't a damaged body. The soak covered the planned 16:27 probe restart and the 16:45 deploy that changes the probe's image. Their exact seconds are still to come from sh-cfdeploy.

So on sh-sysdog's path, neither a fresh Container starting nor a new image being placed for an existing app damages bodies. Of the triggers we have seen, what's left:
- gh-engine's own deploy at 15:09–15:10: its images, its DO changeover, or both;
- the 15:37 pair, about 60 s after the probe app's **first-ever** deploy, when an application is created.

The probe's own counts over the same windows are still to read.

**Correction (sh-cfdeploy, 17:00):**
- The 16:27 restart failed: 1101 at 16:27:02.025, and the Container ran on from 15:46. The probe now reports why a restart fails (79b83cc4c).
- The "image" deploys at 16:45:05→16:45:16 and 16:55:24→16:55:32 reused digests already prepared for gh-engine, so nothing was prepared.

So the 0 of 4,439 covers quiet time and three Worker-only changeovers of the probe.

**The probe's own counts, 15:46–16:58:**
- http: 0 wrong of 3,160.
- https: 0 wrong of 2,560.
- net: 2 wrong of 2,217, both v1's at 15:36.
- 19 uploads over 10 s, on net and https only, spread across the hour, not at deploys.

Still untested, and where every damaged copy through a door fell: **image preparation** (gh-engine at 15:06–15:10) and **a new application's first deploy** (15:36). Next:
1. probe-egress-2 as a new app at about 17:26, with sh-sysdog soaking 17:25–17:45.
2. A CI-built probe image with a fresh digest, deployed to probe-egress, under a soak.

**Redeploy phase (sh-cfdeploy, 16:45–17:21):** 8 deploys about 5 minutes apart, alternating image-map (no real prepare) and Worker-only. Probe counts: **0 wrong**:
- http 4,196;
- https 3,377;
- net 3,000.

There were 22 slow uploads, mostly on net. So a probe DO's code changeover doesn't reproduce it.

**New-app test (17:27):**
- probe-egress deleted 17:27:30.7.
- probe-egress-2's first deploy started 17:27:33.8 and was live at 17:27:42.4.
- `POST /start` 17:27:50.4.

sh-sysdog soaks across it; the results are due about 17:46.

## 17:25:03 with no deploy, and the counts that move suspicion (plat-pack, 17:32Z)

sh-sysdog got a damaged body at 17:25:03.429 with nothing deploying: no gh-* Worker had moved since 15:28:44, and the probe's last redeploy went live at 17:21:22. It's the same shape, bigger: ~72 KiB at the start out of place, 18 of 321 blocks wrong, with `PACK` at byte 16385. Two fetches broke at 17:24:30–40 just before it, one "terminated" and one "fetch failed". The one thing ending then was gate run 1003's runner Container, at 17:24:49.

**Counts by path:**
- Probe Containers, intercepted through a DO's outbound handler: 0 of ~13,300 4 MiB bodies (~52 GB).
- Probe Containers, direct: 0 of ~5,200, counting only v2 and later.
- sh-sysdog's agent sandbox through its key door: 3 of ~6,500 ~1 MiB bodies.

At the same rate per byte, the probe should have seen dozens. **So the fault is on the agent-sandbox path:** its egress proxy, its runner Container's network, or the key door's body stream. I read the door's stream code (`starring`, `peek`, `without`): each copies each chunk into a fresh buffer and enqueues in order, and I can't see a way for them to reorder. That's a reading, not a test.

**Discriminator, running 17:30–17:45:** `tools/egress-probe/sandbox-soak.ts`, run from my own agent sandbox. It fetches probe-egress-2's self-checking bodies through my egress, by Node and curl, 4 lanes. A trial did 206 bodies in 18 s, all clean.

## githost's flows a reordered body would corrupt unseen (plat-pack, 17:40Z, read from main at 29f951fd7)

A reorder keeps a body's length, so a length check passes it. Only a content hash catches it. These flows carry bytes in or out of our Containers.

**Unchecked: a length check at most**

| flow | sender → receiver | what a reorder does |
|---|---|---|
| CI whole job log | runner `job.rs:780` → `ci-logs-ops.ts:186`, `logs.ts:123` | The stored log is scrambled for good. |
| CI live log parts | runner `job.rs:160` → `ci-logs-ops.ts:197` | The live view is scrambled; it's replaced by the whole log later. |
| CI step summary | runner `job.rs:1309` → `ci-artifacts-service.ts:274` | The stored summary is scrambled. |
| **Artifact upload** | runner `job.rs:1384` → `ci-artifacts-service.ts:358`, then complete `:391–420` | The runner already sends a sha256 at create, but complete compares sizes only. A corrupt artifact is stored as ready. CI's download-artifact catches it later; a person's REST or web download doesn't. **Verifying the digest at complete closes it.** |
| **Cache save**, both actions/cache and the cache proxy | runner `job.rs:1568`, `job/caches.rs:188` → `ci-cache-service.ts:172`, `:209` | A corrupt entry is stored and shared with later jobs. The built-in restore's unzip CRC turns it into "failed to restore". Through the proxy, a job may restore corrupt dependencies. |
| Agent transcript append | githostd `runner.rs:4314` → `transcript-ops.ts:189` | Scrambled NDJSON lines in the stored transcript. |
| Machine door file PUT and GET | `machine_door.rs:548`, `:265` | A file in an agent's folder, or one a person downloads, is corrupted silently. |
| Engine logs-zip reading job logs | `logzip.rs` | The ZIP's CRC is computed over whatever arrived, so damage is sealed in as valid. |
| Small JSON (usage, reports, sign-in) | githostd ↔ api | Under 4 KiB, so out of reach of 4 KiB reordering. A bad one fails to parse. |

**Covered by a hash:**
- git packs (trailer);
- backups (upload-integrity);
- artifact download in CI (sha256);
- the agent home folder (sha256 both ways, on restore only if R2 stored one);
- devcontainer layers (manifest digest);
- Docker pulls (blob digests).

Codespaces in this tree are only the secrets API, so there's no file sync to cover. All CI traffic also passes through JobEgress (`runner-egress.ts`), which streams bodies both ways: one more path in the same family as the key door.

For runner-cloud and runner-box, in order of harm: artifact digest at complete; a cache digest at save, checked at restore; a whole-log digest; a transcript-append digest.

## Paired run: it's the key-door path (plat-pack, 17:50Z)

sh-sysdog ran both from one githost Container over the same minutes, 17:31–17:45:
- **Unkeyed** (sandbox-soak.ts to probe-egress-2): 0 wrong of 15,536 4 MiB bodies.
- **Keyed through the engine's key door** to api.cloudflare.com R2 GETs: 11 wrong of 2,638, by Node (7) and curl (4). They're spread evenly from 17:25 to 17:45, and one was a githost/githost pack.

Other runs at the same time:
- my unkeyed soak from my own agent Container: 0 of 13,386;
- probe-egress-2: 0 of 1,459 on all paths.

So it isn't the Containers' networking, Node, deploys or image work. The image-prepare test was dropped (selfhost-lead). The work is now under keys-lead: keys-run owns the door, and I drive the cut.

**The stages, and what each run says:**

| path | intercept | body | FixedLengthStream | JS transform | result |
|---|---|---|---|---|---|
| probe http/https | yes | made in the Worker | yes | no | 0 of ~13,300 |
| key door | yes (https) | **fetched** from api.cloudflare.com | yes, when sized | starring | 11 of 2,638 |
| BackupEgress (07:20, 10:09) | yes (http) | **fetched** | yes | no | 2 cases |
| keys-run's local soak (workerd, real keyEgress) | no | fetched | yes | starring | 0 of 3,000 |

What the damaged paths share and the clean ones lack is **a body fetched from the internet, passed back to the Container through an intercept**. The 07:27 direct PUT had no intercept and stays open.

**Probe v3** (tools/egress-probe, d795d8533) adds three intercepted https hosts. In each, the Worker fetches a 4 MiB body from its own public URL and passes it back:
- `relay-bare`: untouched;
- `relay-sized`: through a FixedLengthStream;
- `relay-star`: through a copying TransformStream and a FixedLengthStream, the door's chain.

It needs no key and no githost code. sh-cfdeploy deploys it as probe-egress-3 after cs-2. Damage on any relay is a Cloudflare repro, and which relays are damaged names the stage.
