export const DOMAINS = [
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

export type Domain = (typeof DOMAINS)[number];

const DOMAIN_SET: ReadonlySet<string> = new Set(DOMAINS);

export function isDomain(value: string): value is Domain {
  return DOMAIN_SET.has(value);
}
