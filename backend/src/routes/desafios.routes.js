import { Router } from 'express';
import { listarDesafios } from '../controllers/desafios.controller.js';
import { autenticar } from '../middleware/auth.js';

const router = Router();

router.get('/', autenticar, listarDesafios);

export default router;