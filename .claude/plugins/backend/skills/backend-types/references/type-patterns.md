# Type Pattern Reference

## Standard Entity (Named ID)

```typescript
// Ref: fully qualified address
interface SessionRef {
  readonly sessionId: string;
}

// Def: defining fields (extends Ref)
interface SessionDef extends SessionRef {
  readonly accountId: string;
  readonly provider: string;
}

// Val: complete value (extends Def + lifecycle)
interface SessionVal extends SessionDef {
  readonly expiresAt: number | null;
  readonly createdAt: number;
}

export type {
  SessionRef as Ref,
  SessionDef as Def,
  SessionVal as Val,
};
```

## Autoincrement Entity (Generated ID)

Def does NOT extend Ref — the caller can't provide the ID.

```typescript
interface MemoryRef {
  readonly memoryId: number;
}

interface MemoryDef {
  readonly sourceMomentId: number;
  readonly targetMomentId: number;
  readonly summary: string;
  readonly tokens: number;
}

interface MemoryVal extends MemoryRef, MemoryDef {
  readonly traversals: number;
  readonly createdAt: number;
}

export type { MemoryRef as Ref, MemoryDef as Def, MemoryVal as Val };
```

## Entity with Row Conversion (SQL Diverges from Val)

```typescript
interface MomentVal extends MomentDef {
  readonly conscious: boolean;           // TypeScript: boolean
  readonly links: MomentLinks | null;    // TypeScript: ReadonlyMap
}

interface MomentRow {
  readonly conscious: number;            // SQL: 0/1
  readonly links: ArrayBuffer | null;    // SQL: packed binary
}

function fromMomentRow(row: MomentRow): MomentVal {
  return {
    ...row,
    conscious: row.conscious !== 0,
    links: row.links !== null ? decodeMomentLinks(row.links) : null,
  };
}

export type { MomentRow as Row };
export { fromMomentRow as fromRow };
```

## Context

```typescript
interface AccountContext {
  readonly env: Env;
  readonly state: DurableObjectState;
  readonly storage: DurableObjectStorage;
  readonly sql: SqlStorage;
  entity: AccountVal;              // Mutable — reassign after writes
  activeStream: AbortController | undefined;  // Domain-specific (optional)
}

export type { AccountContext as Context };
```

## Access Shapes

```typescript
// Inside the Domain (ops functions, route handlers)
interface AccountContextAccess {
  readonly context: AccountContext;
  readonly claims: Claims | undefined;
}

// Outside the Domain (client functions, cross-worker calls)
interface AccountDomainAccess {
  readonly AccountDomain: DurableObjectNamespace;
  readonly token: string | undefined;
}

export type {
  AccountContextAccess as ContextAccess,
  AccountDomainAccess as DomainAccess,
};
```

## Composing Access by Spread

```typescript
// From env + token → DomainAccess
const access: Account.DomainAccess = { ...env, token };

// From context + claims → ContextAccess
const access: Account.ContextAccess = { context, claims };

// From context.env + token → outbound DomainAccess to another Domain
const access: OtherDomain.DomainAccess = { ...context.env, token: claims?.token };
```
