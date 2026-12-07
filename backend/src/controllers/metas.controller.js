import { prisma } from '../lib/prisma.js';
import { badRequest, notFound } from '../lib/errors.js';
import { serializarMeta } from '../lib/serializadores.js';
import {
  cuerpo,
  entero,
  fecha,
  idDeTexto,
  numero,
  opcion,
  sinUndefined,
  texto,
} from '../lib/validar.js';

const ESTADOS = ['pendiente', 'completada'];

function leerDatos(body, { crear }) {
  return sinUndefined({
    idMateria: entero(body.idMateria, 'idMateria', { min: 1, nulo: true }),
    descripcion: texto(body.descripcion, 'descripcion', { max: 255, requerido: crear }),
    valorObjetivo: numero(body.valorObjetivo, 'valorObjetivo', {
      min: 0.01,
      max: 99999999,
      requerido: crear,
    }),
    valorActual: numero(body.valorActual, 'valorActual', { min: 0, max: 99999999 }),
    fechaInicio: fecha(body.fechaInicio, 'fechaInicio', { requerido: crear }),
    fechaFinalizacion: fecha(body.fechaFinalizacion, 'fechaFinalizacion', {
      requerido: crear,
    }),
    estado: opcion(body.estado, 'estado', ESTADOS),
  });
}

// La materia de una meta debe ser del mismo estudiante.
async function verificarMateria(idEstudiante, idMateria) {
  if (!idMateria) return;
  const materia = await prisma.materia.findFirst({
    where: { idMateria, idEstudiante },
    select: { idMateria: true },
  });
  if (!materia) throw notFound('Materia no encontrada');
}

function validarFechas(inicio, fin) {
  if (fin < inicio) {
    throw badRequest('fechaFinalizacion no puede ser anterior a fechaInicio');
  }
}

// Si el cliente no indica el estado y se alcanzó el objetivo, la meta se completa sola.
function completarSiCorresponde(data, objetivo, actual) {
  if (data.estado === undefined && Number(actual) >= Number(objetivo)) {
    data.estado = 'completada';
  }
}

async function buscarMeta(req) {
  const idMeta = idDeTexto(req.params.idMeta, 'idMeta');
  const meta = await prisma.meta.findFirst({
    where: { idMeta, idEstudiante: req.idEstudiante },
  });
  if (!meta) throw notFound('Meta no encontrada');
  return meta;
}

export async function listarMetas(req, res) {
  const where = { idEstudiante: req.idEstudiante };
  if (req.query.idMateria !== undefined) {
    where.idMateria = idDeTexto(req.query.idMateria, 'idMateria');
  }

  const metas = await prisma.meta.findMany({
    where,
    orderBy: [{ fechaFinalizacion: 'asc' }, { idMeta: 'asc' }],
  });
  res.json(metas.map(serializarMeta));
}

export async function crearMeta(req, res) {
  const data = leerDatos(cuerpo(req), { crear: true });
  validarFechas(data.fechaInicio, data.fechaFinalizacion);
  await verificarMateria(req.idEstudiante, data.idMateria);
  completarSiCorresponde(data, data.valorObjetivo, data.valorActual ?? 0);

  const meta = await prisma.meta.create({
    data: { ...data, idEstudiante: req.idEstudiante },
  });
  res.status(201).json(serializarMeta(meta));
}

export async function actualizarMeta(req, res) {
  const previa = await buscarMeta(req);
  const data = leerDatos(cuerpo(req), { crear: false });

  validarFechas(
    data.fechaInicio ?? previa.fechaInicio,
    data.fechaFinalizacion ?? previa.fechaFinalizacion
  );
  await verificarMateria(req.idEstudiante, data.idMateria);
  completarSiCorresponde(
    data,
    data.valorObjetivo ?? previa.valorObjetivo,
    data.valorActual ?? previa.valorActual
  );

  const meta = await prisma.meta.update({
    where: { idMeta: previa.idMeta },
    data,
  });
  res.json(serializarMeta(meta));
}

export async function eliminarMeta(req, res) {
  const meta = await buscarMeta(req);
  await prisma.meta.delete({ where: { idMeta: meta.idMeta } });
  res.json({ mensaje: 'Meta eliminada' });
}