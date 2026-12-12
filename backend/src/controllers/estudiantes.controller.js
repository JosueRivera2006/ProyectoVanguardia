import { prisma } from '../lib/prisma.js';
import { HttpError, notFound } from '../lib/errors.js';
import { minutosEntre } from '../lib/fechas.js';
import {
  serializarEstudiante,
  serializarInsignia,
} from '../lib/serializadores.js';
import { REQUISITOS } from '../lib/disenos.js';
import { correo, cuerpo, sinUndefined, texto } from '../lib/validar.js';
import { rachaVigente } from '../services/gamificacion.service.js';

// Cualquier estudiante autenticado puede ver el perfil de otro (ranking, amigos),
// pero el correo solo lo ve el propio estudiante o un administrador.
export async function obtenerEstudiante(req, res) {
  const estudiante = await prisma.estudiante.findUnique({
    where: { idEstudiante: req.idEstudiante },
  });
  if (!estudiante) throw notFound('Estudiante no encontrado');

  const puedeVerCorreo =
    req.usuario.rol === 'admin' ||
    req.usuario.idEstudiante === estudiante.idEstudiante;

  res.json(serializarEstudiante(estudiante, { incluirCorreo: puedeVerCorreo }));
}

export async function actualizarEstudiante(req, res) {
  const body = cuerpo(req);
  const data = sinUndefined({
    nombre: texto(body.nombre, 'nombre', { max: 100 }),
    correo: correo(body.correo, 'correo'),
  });

  const elegidos = Object.keys(REQUISITOS).filter((c) => body[c] !== undefined);
  if (elegidos.length) {
    const { totalPuntos } = await prisma.estudiante.findUnique({
      where: { idEstudiante: req.idEstudiante },
      select: { totalPuntos: true },
    });
    for (const campo of elegidos) {
      const id = body[campo];
      if (!Object.hasOwn(REQUISITOS[campo], id) || totalPuntos < REQUISITOS[campo][id]) {
        throw new HttpError(403, 'Diseño bloqueado');
      }
      data[campo] = id;
    }
  }

  try {
    const estudiante = await prisma.estudiante.update({
      where: { idEstudiante: req.idEstudiante },
      data,
    });
    res.json(serializarEstudiante(estudiante));
  } catch (error) {
    if (error?.code === 'P2002') {
      throw new HttpError(409, 'El correo ya está registrado');
    }
    throw error;
  }
}

export async function obtenerEstadisticas(req, res) {
  const materias = await prisma.materia.findMany({
    where: { idEstudiante: req.idEstudiante },
    orderBy: { nombre: 'asc' },
    select: {
      idMateria: true,
      nombre: true,
      codigo: true,
      sesiones: { select: { horaInicio: true, horaFin: true } },
    },
  });

  const porMateria = materias.map((m) => {
    const minutos = m.sesiones.reduce(
      (total, s) => total + minutosEntre(s.horaInicio, s.horaFin),
      0
    );
    return {
      idMateria: m.idMateria,
      nombre: m.nombre,
      codigo: m.codigo,
      sesiones: m.sesiones.length,
      minutos,
      horas: Math.round((minutos / 60) * 100) / 100,
    };
  });

  const totalMinutos = porMateria.reduce((total, m) => total + m.minutos, 0);

  res.json({
    totalSesiones: porMateria.reduce((total, m) => total + m.sesiones, 0),
    totalMinutos,
    totalHoras: Math.round((totalMinutos / 60) * 100) / 100,
    porMateria,
  });
}

export async function listarInsignias(req, res) {
  const obtenidas = await prisma.estudianteInsignia.findMany({
    where: { idEstudiante: req.idEstudiante },
    include: { insignia: true },
    orderBy: { fechaObtenida: 'asc' },
  });

  res.json(
    obtenidas.map((o) => ({
      ...serializarInsignia(o.insignia),
      fechaObtenida: o.fechaObtenida.toISOString(),
    }))
  );
}

export function obtenerRacha(req, res) {
  res.json({
    rachaActual: rachaVigente(req.estudiante),
    rachaMax: req.estudiante.rachaMax,
  });
}