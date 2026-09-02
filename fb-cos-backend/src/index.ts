import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';

dotenv.config({ quiet: true });

import pagesRouter from './routes/pages';
import contentRouter from './routes/content';
import aiRouter from './routes/ai';
import schedulerRouter from './routes/scheduler';
import analyticsRouter from './routes/analytics';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(helmet());
app.use(cors({ origin: '*' }));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));

app.use('/api/pages', pagesRouter);
app.use('/api/content', contentRouter);
app.use('/api/ai', aiRouter);
app.use('/api/scheduler', schedulerRouter);
app.use('/api/analytics', analyticsRouter);

app.get('/health', (_, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message });
});

app.listen(PORT, () => {
  console.log(`FB-COS Backend running at http://localhost:${PORT}`);
});

export default app;
