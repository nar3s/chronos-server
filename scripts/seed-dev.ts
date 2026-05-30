import { pool } from '../src/db/client.js';
import { now } from '../src/utils/time.js';

async function main() {
  const t = now();
  await pool.query(
    `INSERT INTO study_sessions (id, user_id, payload, updated_at, deleted_at, client_id)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (id) DO UPDATE SET payload = EXCLUDED.payload, updated_at = EXCLUDED.updated_at`,
    [
      'seed-1',
      'default',
      JSON.stringify({ subtopic: 'seed', durationMinutes: 1, date: '2026-01-01' }),
      t,
      null,
      'seed-script',
    ],
  );
  console.log('seeded study_sessions/seed-1 at', t);
  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
