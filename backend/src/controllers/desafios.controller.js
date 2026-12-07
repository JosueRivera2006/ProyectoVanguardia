import { prisma } from '../lib/prisma.js';
import { HttpError, badRequest, notFound } from '../lib/errors.js';
import { hoy } from '../lib/fechas.js';
import { serializarDesafio } from '../lib/serializadores.js';
import { cuerpo, entero, fecha, texto } from '../lib/validar.js';

// Desafíos que aún no han terminado (en curso o próximos).
export async function listarDesafios(_req, res) {
  const desafios = await prisma.desafio.findMany({
    where: { fechaFin: { gte: hoy() } },
    orderBy: [{ fechaInicio: 'asc' }, { idDesafio: 'asc' }],
  });
  res.json(desafios.map(serializarDesafio));
}

// POST /admin/desafios (solo administradores)
export async function crearDesafio(req, res) {
  const body = cuerpo(req);
  const fechaInicio = fecha(body.fechaInicio, 'fechaInicio', { requerido: true });
  const fechaFin = fecha(body.fechaFin, 'fechaFin', { requerido: true });
  if (fechaFin < fechaInicio) {
    throw badRequest('fechaFin no puede ser anterior a fechaInicio');
  }

  const desafio = await prisma.desafio.create({
    data: {
      nombre: texto(body.nombre, 'nombre', { max: 100, requerido: true }),
      descripcion: texto(body.descripcion, 'descripcion', {
        max: 65535,
        nulo: true,
      }),
      fechaInicio,
      fechaFin,
      puntosRecompensa:
        entero(body.puntosRecompensa, 'puntosRecompensa', { min: 0 }) ?? 0,
    },
  });
  res.status(201).json(serializarDesafio(desafio));
}

export async function listarDesafiosDelEstudiante(req, res) {
  const participaciones = await prisma.desafioEstudiante.findMany({
    where: { idEstudiante: req.idEstudiante },
    include: { desafio: true },
    orderBy: { fechaUnion: 'desc' },
  });

  res.json(
    participaciones.map((p) => ({
      ...serializarDesafio(p.desafio),
      fechaUnion: p.fechaUnion.toISOString(),
    }))
  );
}

export async function unirseADesafio(req, res) {
  const idDesafio = entero(cuerpo(req).idDesafio, 'idDesafio', {
    min: 1,
    requerido: true,
  });

  const desafio = await prisma.desafio.findUnique({ where: { idDesafio } });
  if (!desafio) throw notFound('Desafío no encontrado');
  if (desafio.fechaFin < hoy()) {
    throw badRequest('El desafío ya finalizó');
  }

  try {
    const participacion = await prisma.desafioEstudiante.create({
      data: { idDesafio, idEstudiante: req.idEstudiante },
    });
    res.status(201).json({
      ...serializarDesafio(desafio),
      fechaUnion: participacion.fechaUnion.toISOString(),
    });
  } catch (error) {
    if (error?.code === 'P2002') {
      throw new HttpError(409, 'Ya participa en este desafío');
    }
    throw error;
  }
}