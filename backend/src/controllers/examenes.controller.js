import { prisma } from '../lib/prisma.js';
import { notFound } from '../lib/errors.js';
import { serializarExamen } from '../lib/serializadores.js';
import {
  cuerpo,
  entero,
  fechaHora,
  idDeTexto,
  numero,
  sinUndefined,
  texto,
} from '../lib/validar.js';

function leerDatos(body, { crear }) {
  return sinUndefined({
    titulo: texto(body.titulo, 'titulo', { max: 150, requerido: crear }),
    descripcion: texto(body.descripcion, 'descripcion', { max: 65535, nulo: true }),
    fechaExamen: fechaHora(body.fechaExamen, 'fechaExamen', { requerido: crear }),
    resultadoEsperado: numero(body.resultadoEsperado, 'resultadoEsperado', {
      min: 0,
      max: 100,
      nulo: true,
    }),
    resultadoReal: numero(body.resultadoReal, 'resultadoReal', {
      min: 0,
      max: 100,
      nulo: true,
    }),
    puntosRecompensa: entero(body.puntosRecompensa, 'puntosRecompensa', { min: 0 }),
  });
}

async function buscarExamen(req) {
  const idExamen = idDeTexto(req.params.idExamen, 'idExamen');
  const examen = await prisma.examen.findFirst({
    where: { idExamen, idMateria: req.idMateria },
  });
  if (!examen) throw notFound('Examen no encontrado');
  return examen;
}

export async function listarExamenes(req, res) {
  const examenes = await prisma.examen.findMany({
    where: { idMateria: req.idMateria },
    orderBy: { fechaExamen: 'asc' },
  });
  res.json(examenes.map(serializarExamen));
}

export async function crearExamen(req, res) {
  const data = leerDatos(cuerpo(req), { crear: true });
  const examen = await prisma.examen.create({
    data: { ...data, idMateria: req.idMateria },
  });
  res.status(201).json(serializarExamen(examen));
}

export async function actualizarExamen(req, res) {
  const existente = await buscarExamen(req);
  const data = leerDatos(cuerpo(req), { crear: false });
  const examen = await prisma.examen.update({
    where: { idExamen: existente.idExamen },
    data,
  });
  res.json(serializarExamen(examen));
}

export async function eliminarExamen(req, res) {
  const existente = await buscarExamen(req);
  await prisma.examen.delete({ where: { idExamen: existente.idExamen } });
  res.json({ mensaje: 'Examen eliminado' });
}