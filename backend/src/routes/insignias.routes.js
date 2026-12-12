import { Router } from 'express';
import { listarCatalogo } from '../controllers/insignias.controller.js';
import { autenticar } from '../middleware/auth.js';

const router = Router();

router.get('/', autenticar, listarCatalogo);

export default router;