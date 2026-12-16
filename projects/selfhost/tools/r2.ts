// The backup bucket over R2's S3 API: signature version 4 (region "auto"), payload unsigned so a
// pack streams to or from disk rather than being held whole. Used by backup-to-r2.ts and
// backup-from-r2.ts. The credentials come from a file (R2_BACKUP_ACCESS_KEY_ID,
// R2_BACKUP_SECRET_ACCESS_KEY, R2_BACKUP_ENDPOINT, R2_BACKUP_BUCKET), never argv, and nothing of
// them is printed.
import { createHash, createHmac } from "node:crypto";
import { createReadStream, createWriteStream, mkdirSync, statSync } from "node:fs";
import { dirname } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

export interface Bucket {
  head(key: string): Promise<number | null>;
  put(key: string, file: string): Promise<void>;
  putJson(key: string, value: unknown): Promise<void>;
  getJson<T>(key: string): Promise<T | null>;
  download(key: string, file: string, size?: number): Promise<number>;
}

export function bucket(envFile: string): Bucket {
  process.loadEnvFile(envFile);
  const keyId = process.env.R2_BACKUP_ACCESS_KEY_ID ?? "";
  const secret = process.env.R2_BACKUP_SECRET_ACCESS_KEY ?? "";
  const endpoint = (process.env.R2_BACKUP_ENDPOINT ?? "").replace(/\/$/, "");
  const name = process.env.R2_BACKUP_BUCKET ?? "";
  if (keyId === "" || secret === "" || endpoint === "" || name === "")
    throw new Error(`${envFile} lacks an R2_BACKUP_* value`);

  const hmac = (k: Buffer | string, s: string): Buffer => createHmac("sha256", k).update(s).digest();
  const enc = (k: string): string =>
    k
      .split("/")
      .map((s) => encodeURIComponent(s).replace(/[!'()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase()))
      .join("/");

  /** One signed request, tried up to five times on a 5xx or a dropped connection. `bytes` sizes the time limit. */
  async function s3(
    method: "GET" | "HEAD" | "PUT",
    key: string,
    body?: { stream: () => Readable; size: number; type?: string },
    bytes = body?.size ?? 0,
  ): Promise<Response> {
    const url = new URL(`${endpoint}/${name}/${enc(key)}`);
    for (let attempt = 1; ; attempt++) {
      const now = new Date().toISOString().replace(/[-:]|\.\d{3}/g, "");
      const day = now.slice(0, 8);
      const headers: Record<string, string> = {
        host: url.host,
        "x-amz-content-sha256": "UNSIGNED-PAYLOAD",
        "x-amz-date": now,
      };
      if (body !== undefined) {
        headers["content-length"] = String(body.size);
        if (body.type !== undefined) headers["content-type"] = body.type;
      }
      const names = Object.keys(headers).sort();
      const canonical = [method, url.pathname, "", names.map((n) => `${n}:${headers[n]}\n`).join(""), names.join(";"), "UNSIGNED-PAYLOAD"].join("\n");
      const scope = `${day}/auto/s3/aws4_request`;
      const toSign = ["AWS4-HMAC-SHA256", now, scope, createHash("sha256").update(canonical).digest("hex")].join("\n");
      const signing = hmac(hmac(hmac(hmac(`AWS4${secret}`, day), "auto"), "s3"), "aws4_request");
      const signature = createHmac("sha256", signing).update(toSign).digest("hex");
      const { host: _host, ...sent } = headers;
      try {
        const r = await fetch(url, {
          method,
          headers: { ...sent, authorization: `AWS4-HMAC-SHA256 Credential=${keyId}/${scope}, SignedHeaders=${names.join(";")}, Signature=${signature}` },
          ...(body !== undefined ? { body: Readable.toWeb(body.stream()) as ReadableStream, duplex: "half" } : {}),
          // A minute, and a second more for each 64 KiB: a slow link isn't cut off, a dead one is.
          signal: AbortSignal.timeout(60_000 + Math.ceil(bytes / 65536) * 1000),
        } as RequestInit);
        if (r.status >= 500 && attempt < 5) {
          await r.arrayBuffer();
          throw new Error(`${method} ${key} → ${r.status}`);
        }
        return r;
      } catch (e) {
        if (attempt >= 5) throw e;
        await new Promise((d) => setTimeout(d, 1000 * 2 ** attempt));
      }
    }
  }

  const refused = async (r: Response, what: string): Promise<never> => {
    throw new Error(`${what} → ${r.status} ${(await r.text()).slice(0, 200)}`);
  };

  return {
    async head(key) {
      const r = await s3("HEAD", key);
      if (r.status === 404) return null;
      if (r.status !== 200) return refused(r, `HEAD ${key}`);
      return Number(r.headers.get("content-length"));
    },
    async put(key, file) {
      const size = statSync(file).size;
      const r = await s3("PUT", key, { stream: () => createReadStream(file), size });
      if (r.status !== 200) await refused(r, `PUT ${key}`);
      await r.arrayBuffer();
    },
    async putJson(key, value) {
      const bytes = Buffer.from(JSON.stringify(value, null, 2) + "\n");
      const r = await s3("PUT", key, { stream: () => Readable.from([bytes]), size: bytes.length, type: "application/json" });
      if (r.status !== 200) await refused(r, `PUT ${key}`);
      await r.arrayBuffer();
    },
    async getJson<T>(key: string) {
      const r = await s3("GET", key);
      if (r.status === 404) {
        await r.arrayBuffer();
        return null;
      }
      if (r.status !== 200) return refused(r, `GET ${key}`);
      return (await r.json()) as T;
    },
    async download(key, file, size) {
      // The whole download is tried again on a dropped body, not only the request.
      for (let attempt = 1; ; attempt++) {
        try {
          const r = await s3("GET", key, undefined, size ?? 0);
          if (r.status !== 200) return await refused(r, `GET ${key}`);
          mkdirSync(dirname(file), { recursive: true });
          await pipeline(Readable.fromWeb(r.body! as never), createWriteStream(file));
          const got = statSync(file).size;
          if (size !== undefined && got !== size) throw new Error(`GET ${key}: ${got} bytes, expected ${size}`);
          return got;
        } catch (e) {
          if (attempt >= 5) throw e;
          await new Promise((d) => setTimeout(d, 1000 * 2 ** attempt));
        }
      }
    },
  };
}

/** Run `each` over `items`, `width` at a time. */
export async function pool<T>(items: T[], width: number, each: (t: T) => Promise<void>): Promise<void> {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: width }, async () => {
      for (let t = queue.shift(); t !== undefined; t = queue.shift()) await each(t);
    }),
  );
}
