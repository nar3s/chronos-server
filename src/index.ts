import express from 'express';
import { config } from './config.js';
import { requireAuth } from './middleware/auth.js';
import { errorHandler } from './middleware/errorHandler.js';
import { requestLogger } from './middleware/requestLogger.js';
import { healthRouter } from './routes/health.js';
import { syncRouter } from './routes/sync.js';

const app = express();

app.use(express.json({ limit: '2mb' }));
app.use(requestLogger);

app.use('/v1', healthRouter);
app.use('/v1', requireAuth, syncRouter);

app.use(errorHandler);

app.listen(config.PORT, () => {
  console.log(`chronos-server listening on :${config.PORT} (${config.NODE_ENV})`);
});
