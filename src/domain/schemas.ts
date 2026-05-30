import { z } from 'zod';
import { DOMAINS } from './domains.js';

const domainSchema = z.enum(DOMAINS);

const changeSchema = z.object({
  id: z.string().min(1).max(200),
  payload: z.unknown(),
  updatedAt: z.number().int().nonnegative(),
  deletedAt: z.number().int().nonnegative().nullable().optional(),
  clientId: z.string().max(100).optional(),
});

export const pushBodySchema = z.object({
  domain: domainSchema,
  changes: z.array(changeSchema).min(1).max(100),
});

export const pullQuerySchema = z.object({
  domain: domainSchema,
  since: z.coerce.number().int().nonnegative().default(0),
});

export type PushBody = z.infer<typeof pushBodySchema>;
export type PullQuery = z.infer<typeof pullQuerySchema>;
export type Change = z.infer<typeof changeSchema>;
