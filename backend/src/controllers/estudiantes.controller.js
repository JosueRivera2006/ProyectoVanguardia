import { randomBytes, scryptSync } from 'node:crypto';
import { prisma } from '../lib/prisma.js';

function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export async function listarEstudiantes(_req, res) {
  const estudiantes = await prisma.estudiante.findMany({
    omit: { password: true },
    orderBy: { idEstudiante: 'asc' },
  });

  res.json(estudiantes);
}

export async function obtenerEstudiante(req, res) {
  const idEstudiante = Number(req.params.idEstudiante);
  if (!Number.isInteger(idEstudiante) || idEstudiante <= 0) {
    return res.status(400).json({ error: 'idEstudiante inválido' });
  }

  const estudiante = await prisma.estudiante.findUnique({
    where: { idEstudiante },
    omit: { password: true },
  });

  if (!estudiante) {
    return res.status(404).json({ error: 'Estudiante no encontrado' });
  }

  res.json(estudiante);
}

export async function crearEstudiante(req, res) {
  const { nombre, correo, password } = req.body ?? {};

  if (
    typeof nombre !== 'string' ||
    !nombre.trim() ||
    typeof correo !== 'string' ||
    !correo.trim() ||
    typeof password !== 'string' ||
    !password
  ) {
    return res
      .status(400)
      .json({ error: 'nombre, correo y password son requeridos' });
  }

  try {
    const estudiante = await prisma.estudiante.create({
      data: {
        nombre: nombre.trim(),
        correo: correo.trim().toLowerCase(),
        password: hashPassword(password),
      },
      omit: { password: true },
    });

    res.status(201).json(estudiante);
  } catch (error) {
    if (error?.code === 'P2002') {
      return res.status(409).json({ error: 'El correo ya está registrado' });
    }
    throw error;
  }
}
