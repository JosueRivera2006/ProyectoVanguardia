import { prisma } from '../lib/prisma.js';
import { HttpError } from '../lib/errors.js';
import { serializarMateria } from '../lib/serializadores.js';
import { cuerpo, entero, opcion, sinUndefined, texto } from '../lib/validar.js';

const DURACIONES = ['Semestral', 'Trimestral'];

function leerDatos(body, { crear }) {
  return sinUndefined({
    nombre: texto(body.nombre, 'nombre', { max: 100, requerido: crear }),
    codigo: texto(body.codigo, 'codigo', { max: 20, requerido: crear }),
    descripcion: texto(body.descripcion, 'descripcion', { max: 65535, nulo: true }),
    uv: entero(body.UV, 'UV', { min: 1, max: 100, requerido: crear }),
    duracion: opcion(body.duracion, 'duracion', DURACIONES, { requerido: crear }),
  });
}

const errorSiDuplicada = (error) => {
  if (error?.code === 'P2002') {
    throw new HttpError(409, 'La materia ya existe');
  }
  throw error;
};

export async function listarMaterias(req, res) {
  const materias = await prisma.materia.findMany({
    where: { idEstudiante: req.idEstudiante },
    orderBy: { nombre: 'asc' },
  });
  res.json(materias.map(serializarMateria));
}

export async function crearMateria(req, res) {
  const data = leerDatos(cuerpo(req), { crear: true });

  try {
    const materia = await prisma.materia.create({
      data: { ...data, idEstudiante: req.idEstudiante },
    });
    res.status(201).json(serializarMateria(materia));
  } catch (error) {
    errorSiDuplicada(error);
  }
}

export async function actualizarMateria(req, res) {
  const data = leerDatos(cuerpo(req), { crear: false });

  try {
    const materia = await prisma.materia.update({
      where: { idMateria: req.idMateria },
      data,
    });
    res.json(serializarMateria(materia));
  } catch (error) {
    errorSiDuplicada(error);
  }
}

// Al eliminar una materia se eliminan también sus tareas, exámenes y sesiones.
export async function eliminarMateria(req, res) {
  await prisma.materia.delete({ where: { idMateria: req.idMateria } });
  res.json({ mensaje: 'Materia eliminada' });
}