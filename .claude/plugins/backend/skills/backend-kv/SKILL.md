---
name: backend-kv
description: "When writing KV operations for blob storage without SQL semantics. Use when creating an *-kv.ts file that wraps a KVNamespace binding — avatars, encrypted payloads, cached values, append-only logs, or any data keyed by hierarchical string paths. Functions take the KVNamespace binding directly and use domain-verb names like getX, putX, deleteX, listX."
---

# Writing KV Operations

KV is for data that doesn't need filtering, joining, or transactional consistency — blobs keyed by hierarchical string paths. Avatars, encrypted payloads, cached aggregates, audit logs. The access pattern is get/put/delete/list by key, not queries against a schema.

A KV layer file lives in `<aspect>/<aspect>-kv.ts` and wraps a KVNamespace binding.

## Functions take the KVNamespace directly

KV operation functions accept a `KVNamespace` as their first argument — not a context object. The binding's lowercase domain name (`logs`, `avatars`, `cache`) is the namespace; callers pass `env.logs` directly:

```typescript
import type { Log, LogInfo, LogListOptions, LogListPage, LogRef } from "./log.ts";

function formatLogKey(ref: LogRef): string {
  return "log:" + ref.scope + ":" + ref.logId;
}

export async function getLog<P>(
  logs: KVNamespace,
  ref: LogRef,
): Promise<Log<P> | undefined> {
  const value = await logs.get(formatLogKey(ref), "json");
  return value as Log<P> | undefined;
}

export async function putLog<P>(
  logs: KVNamespace,
  log: Log<P>,
  options?: LogOptions,
): Promise<void> {
  const metadata: LogInfo = {
    scope: log.scope,
    logId: log.logId,
    type: log.type,
    at: log.at,
  };
  const ttl = options?.ttl;
  await logs.put(formatLogKey(log), JSON.stringify(log), {
    metadata,
    ...(ttl !== undefined && { expirationTtl: Math.ceil(ttl / 1000) }),
  });
}

export async function deleteLog(logs: KVNamespace, ref: LogRef): Promise<void> {
  await logs.delete(formatLogKey(ref));
}

export async function listLogs(
  logs: KVNamespace,
  scope: string,
  options?: LogListOptions,
): Promise<LogListPage> {
  const prefix = "log:" + scope + ":";
  const result = await logs.list<LogInfo>({
    prefix,
    ...(options?.cursor !== undefined ? { cursor: options.cursor } : undefined),
    limit: options?.limit ?? 100,
  });
  return {
    logs: result.keys.map((key) => key.metadata!),
    cursor: !result.list_complete ? result.cursor : undefined,
  };
}
```

Domain-verb function names exported directly — `getLog`, `putLog`, `deleteLog`, `listLogs` — no aspect-prefix-then-rename ceremony. KV functions are typically small and there's no namespace-disambiguation pressure.

One key-formatting helper at the top of the file, called by every public function, so the key shape is defined in one place.

Types come from `<aspect>.ts` — `Log<P>`, `LogRef`, `LogInfo`, `LogListOptions`, `LogListPage`.

## Key paths

KV keys are flat strings with hierarchical structure from path conventions:

```
"log:" + ref.scope + ":" + ref.logId
"avatar:" + accountId + ":" + variant
```

The colon separator works well with KV's `prefix:` listing — a trailing colon ensures `"log:acct123-extra"` doesn't accidentally match a prefix search for `"log:acct123"`.

## Metadata

`put` accepts per-key metadata — fields you want from `list` results without `get`ing each value. Type the list call with the metadata interface so the destructured metadata is typed:

```typescript
const page = await logs.list<LogInfo>({ prefix });
return page.keys.map((key) => key.metadata!);
```

## TTL

KV's TTL is in seconds (`expirationTtl`), not milliseconds. Use for caches and ephemeral data; for state that persists with an entity, deletion happens explicitly.

## Bulk operations

For entity teardown, list with the entity's prefix and delete the keys. `Promise.all` on individual deletes within a list page is the standard shape since KV has no batch-delete API:

```typescript
export async function deleteAllLogsForScope(
  logs: KVNamespace,
  scope: string,
): Promise<void> {
  const prefix = "log:" + scope + ":";
  let cursor: string | undefined;
  do {
    const page = await logs.list({ prefix, cursor, limit: 1000 });
    await Promise.all(page.keys.map((key) => logs.delete(key.name)));
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor !== undefined);
}
```
