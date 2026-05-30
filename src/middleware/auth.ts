import type { RequestHandler } from 'express';
import { config } from '../config.js';

const expected = `Bearer ${config.SYNC_TOKEN}`;

export const requireAuth: RequestHandler = (req, res, next) => {
  const header = req.header('authorization');
  if (header !== expected) {
    res.status(401).json({ error: 'unauthorized' });
    return;
  }
  next();
};
