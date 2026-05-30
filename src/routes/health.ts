import { Router } from 'express';
import { now } from '../utils/time.js';

export const healthRouter: Router = Router();

healthRouter.get('/health', (_req, res) => {
  res.json({ status: 'ok', time: now() });
});
