import { prisma } from '../lib/prisma.js';
import { badRequest, notFound } from '../lib/errors.js';
import { PUNTOS_TAREA } from '../config/puntos.js';
import {
  serializarRecompensa,
  serializarTarea,
} from '../lib/serializadores.js';
import {
  cuerpo,
  fecha,
  idDeTexto,
  opcion,
  sinUndefined,
  texto,
} from '../lib/validar.js';
import { aplicarPuntos } from '../services/gamificacion.service.js';

const PRIORIDADES = ['baja', 'media', 'alta'];
const ESTADOS = ['pendiente', 'entregada'];
const DIFICULTADES = ['facil', 'media', 'dificil'];

// Los puntos de una tarea los define el servidor según su dificultad,
// por lo que el cliente no puede asignarse puntos arbitrarios.
function leerDatos(body, { crear }) {
  const dificultad = opcion(body.dificultad, 'dificultad', DIFICULTADES);

  return sinUndefined({
    titulo: texto(body.titulo, 'titulo', { max: 150, requerido: crear }),
    descripcion: texto(body.descripcion, 'descripcion', { max: 65535, nulo: true }),
    fechaAsignada: fecha(body.fechaAsignada, 'fechaAsignada', { requerido: crear }),
    fechaEntrega: fecha(body.fechaEntrega, 'fechaEntrega', { requerido: crear }),
    prioridad: opcion(body.prioridad, 'prioridad', PRIORIDADES),
    estado: opcion(body.estado, 'estado', ESTADOS),
    dificultad,
    puntosRecompensa: dificultad && PUNTOS_TAREA[dificultad],
  });
}

function validarFechas(asignada, entrega) {
  if (entrega < asignada) {
    throw badRequest('fechaEntrega no puede ser anterior a fechaAsignada');
  }
}

async function buscarTarea(req) {
  const idTarea = idDeTexto(req.params.idTarea, 'idTarea');
  const tarea = await prisma.tarea.findFirst({
    where: { idTarea, idMateria: req.idMateria },
  });
  if (!tarea) throw notFound('Tarea no encontrada');
  return tarea;
}

// Puntos que aporta una tarea al total del estudiante: solo cuenta si está entregada.
const puntosAportados = (tarea) =>
  tarea.estado === 'entregada' ? tarea.puntosRecompensa : 0;

export async function listarTareas(req, res) {
  const tareas = await prisma.tarea.findMany({
    where: { idMateria: req.idMateria },
    orderBy: [{ fechaEntrega: 'asc' }, { idTarea: 'asc' }],
  });
  res.json(tareas.map(serializarTarea));
}

export async function crearTarea(req, res) {
  const data = leerDatos(cuerpo(req), { crear: true });
  validarFechas(data.fechaAsignada, data.fechaEntrega);

  // Valores por defecto de dificultad (y sus puntos) cuando el cliente no la envía.
  data.puntosRecompensa ??= PUNTOS_TAREA.media;

  const resultado = await prisma.$transaction(async (tx) => {
    const tarea = await tx.tarea.create({
      data: { ...data, idMateria: req.idMateria },
    });
    const recompensa = await aplicarPuntos(
      tx,
      req.idEstudiante,
      puntosAportados(tarea)
    );
    return { tarea, recompensa };
  });

  res.status(201).json({
    ...serializarTarea(resultado.tarea),
    recompensa: serializarRecompensa(resultado.recompensa),
  });
}

// Al marcar la tarea como entregada se suman sus puntos; si se vuelve a
// "pendiente" se restan, para que no se puedan cobrar varias veces.
export async function actualizarTarea(req, res) {
  const previa = await buscarTarea(req);
  const data = leerDatos(cuerpo(req), { crear: false });
  validarFechas(
    data.fechaAsignada ?? previa.fechaAsignada,
    data.fechaEntrega ?? previa.fechaEntrega
  );

  const resultado = await prisma.$transaction(async (tx) => {
    const tarea = await tx.tarea.update({
      where: { idTarea: previa.idTarea },
      data,
    });
    const delta = puntosAportados(tarea) - puntosAportados(previa);
    const recompensa = await aplicarPuntos(tx, req.idEstudiante, delta);
    return { tarea, recompensa };
  });

  res.json({
    ...serializarTarea(resultado.tarea),
    recompensa: serializarRecompensa(resultado.recompensa),
  });
}

export async function eliminarTarea(req, res) {
  const tarea = await buscarTarea(req);
  await prisma.tarea.delete({ where: { idTarea: tarea.idTarea } });
  res.json({ mensaje: 'Tarea eliminada' });
}