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

Whether 07:27Z was also during a rollout: asked of sh-cfdeploy. If it was, the repro is a soak straight across a deploy, and that's what goes to Cloudflare.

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
