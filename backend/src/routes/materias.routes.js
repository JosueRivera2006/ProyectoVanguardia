import { Router } from 'express';
import {
  actualizarMateria,
  crearMateria,
  eliminarMateria,
  listarMaterias,
} from '../controllers/materias.controller.js';
import {
  actualizarExamen,
  crearExamen,
  eliminarExamen,
  listarExamenes,
} from '../controllers/examenes.controller.js';
import {
  actualizarTarea,
  crearTarea,
  eliminarTarea,
  listarTareas,
} from '../controllers/tareas.controller.js';
import { cargarMateria } from '../middleware/auth.js';

const router = Router();

router.get('/', listarMaterias);
router.post('/', crearMateria);

// :idMateria se valida y se comprueba que sea del estudiante antes de cada ruta.
router.put('/:idMateria', cargarMateria, actualizarMateria);
router.delete('/:idMateria', cargarMateria, eliminarMateria);

router.get('/:idMateria/examenes', cargarMateria, listarExamenes);
router.post('/:idMateria/examenes', cargarMateria, crearExamen);
router.put('/:idMateria/examenes/:idExamen', cargarMateria, actualizarExamen);
router.delete('/:idMateria/examenes/:idExamen', cargarMateria, eliminarExamen);

router.get('/:idMateria/tareas', cargarMateria, listarTareas);
router.post('/:idMateria/tareas', cargarMateria, crearTarea);
router.put('/:idMateria/tareas/:idTarea', cargarMateria, actualizarTarea);
router.delete('/:idMateria/tareas/:idTarea', cargarMateria, eliminarTarea);

export default router;