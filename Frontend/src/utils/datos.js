import { materias, tareas, examenes, sesionesEstudio } from "../datos_en_duro";
import { HOY, minutosSesion } from "./fechas";

export const materiaPorId = (id) => materias.find((m) => m.idMateria === id);

export const tareasPendientes = (idMateria) =>
  tareas.filter((t) => t.idMateria === idMateria && t.estado !== "completada");

export const proximoExamen = (idMateria) =>
  examenes
    .filter((e) => e.idMateria === idMateria && e.fechaExamen >= HOY)
    .sort((a, b) => a.fechaExamen.localeCompare(b.fechaExamen))[0];

export const minutosPorMateria = (idMateria) =>
  sesionesEstudio
    .filter((s) => s.idMateria === idMateria)
    .reduce((total, s) => total + minutosSesion(s), 0);