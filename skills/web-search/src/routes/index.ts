import { Express } from 'express';
import { searchRoutes } from './searchRoutes';
import { historyRoutes } from './historyRoutes';

export function setupRoutes(app: Express) {
  app.use('/api/search', searchRoutes);
  app.use('/api/history', historyRoutes);
}
