import { and, eq, gt, inArray } from 'drizzle-orm';
import { db } from '../db/client.js';
import { tables } from '../db/schema.js';
import type { Change, PushBody, PullQuery } from '../domain/schemas.js';
import { now } from '../utils/time.js';

const DEFAULT_USER_ID = 'default';

export interface PushResult {
  accepted: string[];
  rejected: Array<{ id: string; reason: string; serverUpdatedAt: number }>;
}

export interface PullResult {
  changes: Array<{
    id: string;
    payload: unknown;
    updatedAt: number;
    deletedAt: number | null;
  }>;
  serverTime: number;
}

export async function push(body: PushBody, userId = DEFAULT_USER_ID): Promise<PushResult> {
  const table = tables[body.domain];
  const incomingIds = body.changes.map((c) => c.id);

  const existing = await db
    .select({ id: table.id, updatedAt: table.updatedAt })
    .from(table)
    .where(and(eq(table.userId, userId), inArray(table.id, incomingIds)));

  const existingMap = new Map(existing.map((r) => [r.id, r.updatedAt]));

  const accepted: string[] = [];
  const rejected: PushResult['rejected'] = [];
  const toUpsert: Change[] = [];

  for (const change of body.changes) {
    const prevUpdatedAt = existingMap.get(change.id);
    if (prevUpdatedAt !== undefined && change.updatedAt <= prevUpdatedAt) {
      rejected.push({
        id: change.id,
        reason: 'stale_update',
        serverUpdatedAt: prevUpdatedAt,
      });
      continue;
    }
    toUpsert.push(change);
    accepted.push(change.id);
  }

  if (toUpsert.length > 0) {
    await db
      .insert(table)
      .values(
        toUpsert.map((c) => ({
          id: c.id,
          userId,
          payload: c.payload as object,
          updatedAt: c.updatedAt,
          deletedAt: c.deletedAt ?? null,
          clientId: c.clientId ?? null,
        })),
      )
      .onConflictDoUpdate({
        target: table.id,
        set: {
          payload: (table as any).payload,
          updatedAt: (table as any).updatedAt,
          deletedAt: (table as any).deletedAt,
          clientId: (table as any).clientId,
        },
      });
  }

  return { accepted, rejected };
}

export async function pull(query: PullQuery, userId = DEFAULT_USER_ID): Promise<PullResult> {
  const table = tables[query.domain];

  const rows = await db
    .select({
      id: table.id,
      payload: table.payload,
      updatedAt: table.updatedAt,
      deletedAt: table.deletedAt,
    })
    .from(table)
    .where(and(eq(table.userId, userId), gt(table.updatedAt, query.since)))
    .orderBy(table.updatedAt);

  return {
    changes: rows.map((r) => ({
      id: r.id,
      payload: r.payload,
      updatedAt: r.updatedAt,
      deletedAt: r.deletedAt,
    })),
    serverTime: now(),
  };
}
