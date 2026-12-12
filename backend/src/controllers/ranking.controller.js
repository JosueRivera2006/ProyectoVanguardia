import { prisma } from '../lib/prisma.js';
import { badRequest } from '../lib/errors.js';
import { rachaVigente } from '../services/gamificacion.service.js';

const LIMITE_POR_DEFECTO = 50;
const LIMITE_MAXIMO = 200;

function leerLimite(valor) {
  if (valor === undefined) return LIMITE_POR_DEFECTO;
  const limite = typeof valor === 'string' && /^\d+$/.test(valor) ? Number(valor) : NaN;
  if (!Number.isSafeInteger(limite) || limite < 1 || limite > LIMITE_MAXIMO) {
    throw badRequest(`limite debe ser un entero entre 1 y ${LIMITE_MAXIMO}`);
  }
  return limite;
}

function leerBooleano(valor, campo) {
  if (valor === undefined) return false;
  if (valor === 'true' || valor === '1') return true;
  if (valor === 'false' || valor === '0') return false;
  throw badRequest(`${campo} debe ser true o false`);
}

// Ranking de estudiantes por puntos. Con soloAmigos=true se limita a las amistades
// aceptadas del usuario autenticado (y él mismo).
export async function obtenerRanking(req, res) {
  const limite = leerLimite(req.query.limite);
  const soloAmigos = leerBooleano(req.query.soloAmigos, 'soloAmigos');

  let idsPermitidos;

  if (soloAmigos) {
    const yo = req.usuario.idEstudiante;
    const amistades = await prisma.solicitudAmistad.findMany({
      where: {
        estado: 'aceptada',
        OR: [{ idEstudiante1: yo }, { idEstudiante2: yo }],
      },
      select: { idEstudiante1: true, idEstudiante2: true },
    });

    const ids = new Set([yo]);
    for (const a of amistades) {
      ids.add(a.idEstudiante1);
      ids.add(a.idEstudiante2);
    }
    idsPermitidos = [...ids];
  }

  const estudiantes = await prisma.estudiante.findMany({
    where: {
      rol: 'estudiante',
      ...(idsPermitidos && { idEstudiante: { in: idsPermitidos } }),
    },
    orderBy: [{ totalPuntos: 'desc' }, { idEstudiante: 'asc' }],
    take: limite,
    select: {
      idEstudiante: true,
      nombre: true,
      totalPuntos: true,
      rachaActual: true,
      rachaMax: true,
      ultimaFechaEstudio: true,
      disenoFondo: true,
      disenoMarco: true,
    },
  });

  res.json(
    estudiantes.map((e, i) => ({
      posicion: i + 1,
      idEstudiante: e.idEstudiante,
      nombre: e.nombre,
      totalPuntos: e.totalPuntos,
      rachaActual: rachaVigente(e),
      rachaMax: e.rachaMax,
      disenoFondo: e.disenoFondo,
      disenoMarco: e.disenoMarco,
    }))
  );
}