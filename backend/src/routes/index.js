import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import adminRouter from './panelAdmin.routes.js';
import authRouter from './auth.routes.js';
import desafiosRouter from './desafios.routes.js';
import estudiantesRouter from './estudiantes.routes.js';
import rankingRouter from './ranking.routes.js';
import insigniasRouter from './insignias.routes.js';

const router = Router();

router.get('/health', async (_req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.json({ status: 'ok', database: 'connected' });
});

router.use('/auth', authRouter);
router.use('/admin', adminRouter);
router.use('/desafios', desafiosRouter);
router.use('/ranking', rankingRouter);
router.use('/estudiantes', estudiantesRouter);
router.use('/insignias', insigniasRouter);

export default router;