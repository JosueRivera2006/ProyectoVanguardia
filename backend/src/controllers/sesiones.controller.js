import { prisma } from '../lib/prisma.js';
import { badRequest, notFound } from '../lib/errors.js';
import { calcularPuntosSesion } from '../config/puntos.js';
import { hoy, minutosEntre } from '../lib/fechas.js';
import {
  serializarEstudiante,
  serializarRecompensa,
  serializarSesion,
} from '../lib/serializadores.js';
import {
  cuerpo,
  entero,
  fecha,
  hora,
  texto,
} from '../lib/validar.js';
import {
  aplicarPuntos,
  calcularRacha,
} from '../services/gamificacion.service.js';

export async function listarSesiones(req, res) {
  const sesiones = await prisma.sesionEstudio.findMany({
    where: { idEstudiante: req.idEstudiante },
    orderBy: [{ fecha: 'desc' }, { horaInicio: 'desc' }],
  });
  res.json(sesiones.map(serializarSesion));
}

// Registra una sesión y, en la misma transacción:
//  - suma los puntos al estudiante y revisa si gana insignias
//  - actualiza su racha
//  - si la sesión aporta a una meta, le suma las horas estudiadas
export async function registrarSesion(req, res) {
  const body = cuerpo(req);

  const idMateria = entero(body.idMateria, 'idMateria', { min: 1, requerido: true });
  const idMeta = entero(body.idMeta, 'idMeta', { min: 1, nulo: true });
  const fechaSesion = fecha(body.fecha, 'fecha', { requerido: true });
  const horaInicio = hora(body.horaInicio, 'horaInicio', { requerido: true });
  const horaFin = hora(body.horaFin, 'horaFin', { requerido: true });
  const descripcion = texto(body.descripcion, 'descripcion', {
    max: 65535,
    nulo: true,
  });

  if (fechaSesion > hoy()) {
    throw badRequest('fecha no puede ser futura');
  }
  const minutos = minutosEntre(horaInicio, horaFin);
  if (minutos <= 0) {
    throw badRequest('horaFin debe ser posterior a horaInicio');
  }

  const materia = await prisma.materia.findFirst({
    where: { idMateria, idEstudiante: req.idEstudiante },
    select: { idMateria: true },
  });
  if (!materia) throw notFound('Materia no encontrada');

  const resultado = await prisma.$transaction(async (tx) => {
    if (idMeta) {
      const meta = await tx.meta.findFirst({
        where: { idMeta, idEstudiante: req.idEstudiante },
      });
      if (!meta) throw notFound('Meta no encontrada');
      if (fechaSesion < meta.fechaInicio || fechaSesion > meta.fechaFinalizacion) {
        throw badRequest('La fecha de la sesión está fuera del período de la meta');
      }

      const horas = minutos / 60;
      const valorActual =
        Math.round((Number(meta.valorActual) + horas) * 100) / 100;
      await tx.meta.update({
        where: { idMeta },
        data: {
          valorActual,
          ...(valorActual >= Number(meta.valorObjetivo) && { estado: 'completada' }),
        },
      });
    }

    const estudiante = await tx.estudiante.findUniqueOrThrow({
      where: { idEstudiante: req.idEstudiante },
    });

    const puntosObtenidos = calcularPuntosSesion(minutos);
    const sesion = await tx.sesionEstudio.create({
      data: {
        idEstudiante: req.idEstudiante,
        idMateria,
        idMeta: idMeta ?? null,
        fecha: fechaSesion,
        horaInicio,
        horaFin,
        descripcion: descripcion ?? null,
        puntosObtenidos,
      },
    });

    const racha = calcularRacha(estudiante, fechaSesion);
    if (Object.keys(racha).length > 0) {
      await tx.estudiante.update({
        where: { idEstudiante: req.idEstudiante },
        data: racha,
      });
    }

    const recompensa = await aplicarPuntos(tx, req.idEstudiante, puntosObtenidos);
    const actualizado = await tx.estudiante.findUniqueOrThrow({
      where: { idEstudiante: req.idEstudiante },
    });

    return { sesion, recompensa, actualizado };
  });

  res.status(201).json({
    ...serializarSesion(resultado.sesion),
    recompensa: serializarRecompensa(resultado.recompensa),
    estudiante: serializarEstudiante(resultado.actualizado),
  });
}