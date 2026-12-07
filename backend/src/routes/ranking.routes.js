import { Router } from 'express';
import { obtenerRanking } from '../controllers/ranking.controller.js';
import { autenticar } from '../middleware/auth.js';

const router = Router();

router.get('/', autenticar, obtenerRanking);

export default router;