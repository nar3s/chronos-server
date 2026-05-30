import {
  bigint,
  index,
  jsonb,
  pgTable,
  text,
} from 'drizzle-orm/pg-core';
import { DOMAINS, type Domain } from '../domain/domains.js';

function syncTable(name: string) {
  return pgTable(
    name,
    {
      id: text('id').primaryKey(),
      userId: text('user_id').notNull(),
      payload: jsonb('payload').notNull(),
      updatedAt: bigint('updated_at', { mode: 'number' }).notNull(),
      deletedAt: bigint('deleted_at', { mode: 'number' }),
      clientId: text('client_id'),
    },
    (t) => ({
      byUserUpdated: index(`${name}_user_updated_idx`).on(t.userId, t.updatedAt),
    }),
  );
}

export const tables = Object.fromEntries(
  DOMAINS.map((d) => [d, syncTable(d)]),
) as Record<Domain, ReturnType<typeof syncTable>>;
