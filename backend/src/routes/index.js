import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import estudiantesRouter from './estudiantes.routes.js';

const router = Router();

router.get('/health', async (_req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.json({ status: 'ok', database: 'connected' });
});

router.use('/estudiantes', estudiantesRouter);

export default router;
