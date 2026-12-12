import { aFecha, aHora } from './fechas.js';
import { rachaVigente } from '../services/gamificacion.service.js';

// Convierten los registros de Prisma al formato definido en api.yaml
// (fechas 'YYYY-MM-DD', horas 'HH:MM:SS', decimales como número, UV en mayúsculas).

const aNumero = (valor) => (valor === null || valor === undefined ? null : Number(valor));

export function serializarEstudiante(e, { incluirCorreo = true } = {}) {
  return {
    idEstudiante: e.idEstudiante,
    nombre: e.nombre,
    ...(incluirCorreo && { correo: e.correo }),
    totalPuntos: e.totalPuntos,
    rachaActual: rachaVigente(e),
    rachaMax: e.rachaMax,
    disenoFondo: e.disenoFondo,
    disenoMarco: e.disenoMarco,
    disenoTema: e.disenoTema,
  };
}

export const serializarMateria = (m) => ({
  idMateria: m.idMateria,
  nombre: m.nombre,
  codigo: m.codigo,
  descripcion: m.descripcion,
  UV: m.uv,
  duracion: m.duracion,
});

export const serializarMeta = (m) => ({
  idMeta: m.idMeta,
  idMateria: m.idMateria,
  descripcion: m.descripcion,
  valorObjetivo: aNumero(m.valorObjetivo),
  valorActual: aNumero(m.valorActual),
  fechaInicio: aFecha(m.fechaInicio),
  fechaFinalizacion: aFecha(m.fechaFinalizacion),
  estado: m.estado,
});

export const serializarExamen = (e) => ({
  idExamen: e.idExamen,
  titulo: e.titulo,
  descripcion: e.descripcion,
  fechaExamen: e.fechaExamen.toISOString(),
  resultadoEsperado: aNumero(e.resultadoEsperado),
  resultadoReal: aNumero(e.resultadoReal),
  puntosRecompensa: e.puntosRecompensa,
});

export const serializarTarea = (t) => ({
  idTarea: t.idTarea,
  titulo: t.titulo,
  descripcion: t.descripcion,
  fechaAsignada: aFecha(t.fechaAsignada),
  fechaEntrega: aFecha(t.fechaEntrega),
  prioridad: t.prioridad,
  estado: t.estado,
  dificultad: t.dificultad,
  puntosRecompensa: t.puntosRecompensa,
});

export const serializarSesion = (s) => ({
  idSesion: s.idSesion,
  idMateria: s.idMateria,
  idMeta: s.idMeta,
  fecha: aFecha(s.fecha),
  horaInicio: aHora(s.horaInicio),
  horaFin: aHora(s.horaFin),
  descripcion: s.descripcion,
  puntosObtenidos: s.puntosObtenidos,
});

export const serializarInsignia = (i) => ({
  idInsignia: i.idInsignia,
  nombre: i.nombre,
  descripcion: i.descripcion,
  logo: i.logo,
  puntosNecesarios: i.puntosNecesarios,
});

export const serializarDesafio = (d) => ({
  idDesafio: d.idDesafio,
  nombre: d.nombre,
  descripcion: d.descripcion,
  fechaInicio: aFecha(d.fechaInicio),
  fechaFin: aFecha(d.fechaFin),
  puntosRecompensa: d.puntosRecompensa,
});

export const serializarRecompensa = (r) => ({
  puntos: r.puntos,
  totalPuntos: r.totalPuntos,
  insigniasNuevas: r.insigniasNuevas.map(serializarInsignia),
});