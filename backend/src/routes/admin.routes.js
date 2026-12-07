import { Router } from 'express';
import { crearDesafio } from '../controllers/desafios.controller.js';
import { autenticar, requerirAdmin } from '../middleware/auth.js';

const router = Router();

router.use(autenticar, requerirAdmin);

router.post('/desafios', crearDesafio);

export default router;