import { Router } from 'express';
import {
  actualizarEstudiante,
  listarInsignias,
  obtenerEstadisticas,
  obtenerEstudiante,
  obtenerRacha,
} from '../controllers/estudiantes.controller.js';
import {
  listarAmistades,
  enviarSolicitud,
  responderSolicitud,
} from '../controllers/amistades.controller.js';
import {
  listarDesafiosDelEstudiante,
  unirseADesafio,
} from '../controllers/desafios.controller.js';
import {
  actualizarMeta,
  crearMeta,
  eliminarMeta,
  listarMetas,
} from '../controllers/metas.controller.js';
import {
  listarSesiones,
  registrarSesion,
} from '../controllers/sesiones.controller.js';
import {
  autenticar,
  cargarEstudiante,
  propietarioOAdmin,
  validarIdEstudiante,
} from '../middleware/auth.js';
import materiasRouter from './materias.routes.js';

// Recursos que solo puede usar el propio estudiante (o un administrador).
const recursos = Router();

recursos.put('/', actualizarEstudiante);
recursos.get('/estadisticas', obtenerEstadisticas);
recursos.get('/insignias', listarInsignias);
recursos.get('/racha', obtenerRacha);

recursos.get('/desafios', listarDesafiosDelEstudiante);
recursos.post('/desafios', unirseADesafio);

recursos.get('/amistades', listarAmistades);
recursos.post('/amistades', enviarSolicitud);
recursos.patch('/amistades/:idAmistad', responderSolicitud);

recursos.use('/materias', materiasRouter);

recursos.get('/metas', listarMetas);
recursos.post('/metas', crearMeta);
recursos.patch('/metas/:idMeta', actualizarMeta);
recursos.delete('/metas/:idMeta', eliminarMeta);

recursos.get('/sesiones', listarSesiones);
recursos.post('/sesiones', registrarSesion);

const router = Router();

router.use(autenticar);

// El perfil básico lo puede ver cualquier estudiante autenticado (ranking, amigos).
router.get('/:idEstudiante', validarIdEstudiante, obtenerEstudiante);

router.use(
  '/:idEstudiante',
  validarIdEstudiante,
  propietarioOAdmin,
  cargarEstudiante,
  recursos
);

export default router;