import { Router } from 'express';
import { getStore } from './store.js';

const router = Router();
router.get('/vehicles', (req, res) => {
  const snap = getStore().getSnapshot();
  res.json(snap.vehicles);
});
router.get('/state', (req, res) => {
  res.json(getStore().getSnapshot());
});
export { router as apiRoutes };
