import { Router } from 'express';
import {
  crearEstudiante,
  listarEstudiantes,
  obtenerEstudiante,
} from '../controllers/estudiantes.controller.js';

const router = Router();

router.get('/', listarEstudiantes);
router.get('/:idEstudiante', obtenerEstudiante);
router.post('/', crearEstudiante);

export default router;
