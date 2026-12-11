---
name: backend-vectorize
description: "When writing Vectorize operations for semantic search with per-entity indices. Use when creating a *-vec.ts file, provisioning Vectorize indices, upserting or querying vectors, managing metadata indexes, or implementing the embedding-to-upsert pipeline."
---

# Writing Vectorize Operations

Semantic recall in this architecture is scoped to a single entity — each account, each project, each Domain instance that needs vector search provisions its own Vectorize index. A single shared index across all entities would force every recall query to filter on metadata and defeat the index's purpose. Per-entity indices keep recall queries clean and per-entity costs bounded.

Vectorize bindings in wrangler are static and declared at deploy time per named index, which can't represent thousands of per-entity indices. Access goes through the Cloudflare REST API using `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` secrets.

## Per-entity indices

### Index naming

Indices are named with environment, model tag, and entity ID for isolation and model migration:

```typescript
function formatIndexName(mode: string | undefined, model: string, entityId: string): string {
  const prefix = mode === "dev" ? "myapp-dev" : "myapp";
  const modelTag = abbreviateModel(model);
  return prefix + "-" + modelTag + "-" + entityId;
}
```

Separate indices per model means migrating to a new embedding model creates new indices without disrupting the old ones.

### Provisioning at construction

```typescript
await vectorize.createIndex(cloudflare, {
  name: formatIndexName(env.MODE, env.EMBEDDING_MODEL, entityId),
  config: {
    dimensions: getEmbeddingDimensions(env.EMBEDDING_MODEL),
    metric: "cosine",
  },
});

await Promise.all([
  vectorize.createMetadataIndex(context, { propertyName: "sourceId", indexType: "number" }),
  vectorize.createMetadataIndex(context, { propertyName: "chunkId", indexType: "number" }),
]);
```

Deletion deprovisions the index as an external resource — before clearing DO SQL state, so partial failure doesn't orphan it.

## Vector IDs

Vector IDs are position-addressed: derived from the source record's ID and chunk position via SHA-256. This makes re-embedding idempotent — the same chunk in the same position produces the same vector ID. Content-addressing (hashing the text) was rejected because two different records can share the same text and would collide.

```typescript
async function getVectorId(chunkId: number, chunkIndex: number): Promise<string> {
  const input = chunkId.toString() + ":" + chunkIndex.toString();
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}
```

## The `*-vec.ts` file

Wraps the Vectorize REST API with aspect-specific types:

```typescript
import { vectorize } from "@mypackage/util";

export async function createIndex(context: vectorize.Context, model: string): Promise<void> {
  await vectorize.createIndex(context, {
    name: context.indexName,
    config: { dimensions: getEmbeddingDimensions(model), metric: "cosine" },
  });
}

export async function upsertVectors(
  context: vectorize.Context,
  vectors: readonly VectorUpsert[],
): Promise<void> {
  await vectorize.upsertVectors(context, vectors.map((v) => ({ ...v, values: [...v.values] })));
}

export async function queryVectors(
  context: vectorize.Context,
  params: VectorQueryParams,
): Promise<readonly VectorMatch[]> {
  const response = await vectorize.queryVectors(context, {
    vector: [...params.vector],
    returnMetadata: "indexed",
    ...params,
  });
  return response.result?.matches ?? [];
}
```

## The embedding pipeline

The flow from source content to searchable vectors:

1. **Extract** embeddable text from source records — role-aware, not all content is worth embedding (system prompts and tool results carry structure, not narrative).
2. **Chunk** text into segments sized for the embedding model.
3. **Embed** chunks via the embedding API.
4. **Upsert** vectors with metadata to the entity's Vectorize index.

This pipeline runs as background work — enqueued as an actor queue message or Workers Queue job after the source content is committed. Text extraction, chunking, and model configuration live in the aspect's type file alongside the vector metadata types.
