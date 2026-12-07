import { prisma } from '../lib/prisma.js';
import { HttpError, notFound } from '../lib/errors.js';
import { verificarToken } from '../lib/jwt.js';
import { idDeTexto } from '../lib/validar.js';

// Exige "Authorization: Bearer <token>" y deja el usuario en req.usuario.
export function autenticar(req, _res, next) {
  const [esquema, token] = (req.headers.authorization ?? '').split(' ');
  if (esquema !== 'Bearer' || !token) {
    throw new HttpError(401, 'Se requiere iniciar sesión');
  }

  const payload = verificarToken(token);
  if (!payload) {
    throw new HttpError(401, 'Token inválido o expirado');
  }

  req.usuario = { idEstudiante: Number(payload.sub), rol: payload.rol };
  next();
}

export function requerirAdmin(req, _res, next) {
  if (req.usuario.rol !== 'admin') {
    throw new HttpError(403, 'Solo administradores');
  }
  next();
}

// Valida :idEstudiante de la URL y lo deja en req.idEstudiante.
export function validarIdEstudiante(req, _res, next) {
  req.idEstudiante = idDeTexto(req.params.idEstudiante, 'idEstudiante');
  next();
}

// Cada estudiante solo puede tocar sus propios recursos (el admin puede con todos).
export function propietarioOAdmin(req, _res, next) {
  const esPropietario = req.usuario.idEstudiante === req.idEstudiante;
  if (!esPropietario && req.usuario.rol !== 'admin') {
    throw new HttpError(403, 'No tienes permiso para acceder a este recurso');
  }
  next();
}

// Carga el estudiante de la URL en req.estudiante o responde 404.
export async function cargarEstudiante(req, _res, next) {
  const estudiante = await prisma.estudiante.findUnique({
    where: { idEstudiante: req.idEstudiante },
  });
  if (!estudiante) throw notFound('Estudiante no encontrado');
  req.estudiante = estudiante;
  next();
}

// Valida :idMateria y comprueba que la materia pertenezca al estudiante de la URL.
export async function cargarMateria(req, _res, next) {
  req.idMateria = idDeTexto(req.params.idMateria, 'idMateria');
  const materia = await prisma.materia.findFirst({
    where: { idMateria: req.idMateria, idEstudiante: req.idEstudiante },
  });
  if (!materia) throw notFound('Materia no encontrada');
  req.materia = materia;
  next();
}