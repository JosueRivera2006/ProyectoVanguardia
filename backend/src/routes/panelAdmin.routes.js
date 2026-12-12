import { Router } from 'express';
import * as c from '../controllers/panelAdmin.controller.js';
import { autenticarAdmin } from '../middleware/authAdmin.js';

// Envuelve los controladores async para que sus errores lleguen al manejador de index.js
const h = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const router = Router();

router.post('/login', h(c.login));

router.use(autenticarAdmin); // todo lo de abajo exige token de administrador

router.get('/me', h(c.perfil));
router.get('/resumen', h(c.resumen));

router.get('/administradores', h(c.listarAdministradores));
router.post('/administradores', h(c.crearAdministrador));
router.delete('/administradores/:id', h(c.eliminarAdministrador));

router.get('/estudiantes', h(c.listarEstudiantes));
router.post('/estudiantes', h(c.crearEstudiante));
router.put('/estudiantes/:id', h(c.actualizarEstudiante));
router.delete('/estudiantes/:id', h(c.eliminarEstudiante));

router.get('/desafios', h(c.listarDesafios));
router.post('/desafios', h(c.crearDesafio));
router.put('/desafios/:id', h(c.actualizarDesafio));
router.delete('/desafios/:id', h(c.eliminarDesafio));

router.get('/insignias', h(c.listarInsignias));
router.post('/insignias', h(c.crearInsignia));
router.put('/insignias/:id', h(c.actualizarInsignia));
router.delete('/insignias/:id', h(c.eliminarInsignia));

export default router;