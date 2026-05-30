import { Router } from 'express';
import { pullQuerySchema, pushBodySchema } from '../domain/schemas.js';
import { pull, push } from '../services/syncService.js';

export const syncRouter: Router = Router();

syncRouter.post('/sync/push', async (req, res, next) => {
  try {
    const body = pushBodySchema.parse(req.body);
    const result = await push(body);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

syncRouter.get('/sync/pull', async (req, res, next) => {
  try {
    const query = pullQuerySchema.parse(req.query);
    const result = await pull(query);
    res.json(result);
  } catch (err) {
    next(err);
  }
});
