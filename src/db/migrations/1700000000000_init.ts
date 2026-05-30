import type { MigrationBuilder } from 'node-pg-migrate';

const DOMAINS = [
  'study_sessions',
  'study_goals',
  'study_checkpoints',
  'study_plans',
  'gym_sessions',
  'sleep_logs',
  'body_weights',
  'nutrition_logs',
  'snapshots',
  'habits',
  'habit_logs',
  'bookmarks',
  'diary_entries',
  'memories',
  'settings',
] as const;

export async function up(pgm: MigrationBuilder): Promise<void> {
  for (const name of DOMAINS) {
    pgm.createTable(name, {
      id: { type: 'text', primaryKey: true },
      user_id: { type: 'text', notNull: true },
      payload: { type: 'jsonb', notNull: true },
      updated_at: { type: 'bigint', notNull: true },
      deleted_at: { type: 'bigint' },
      client_id: { type: 'text' },
    });
    pgm.createIndex(name, ['user_id', 'updated_at'], {
      name: `${name}_user_updated_idx`,
    });
  }
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  for (const name of [...DOMAINS].reverse()) {
    pgm.dropTable(name);
  }
}
