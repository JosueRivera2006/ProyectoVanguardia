import 'dotenv/config';
import { prisma } from '../lib/prisma.js';
import { hashPassword } from '../lib/password.js';

// Catálogo de insignias (se desbloquean automáticamente al alcanzar los puntos).
const INSIGNIAS = [
  { nombre: 'Primeros pasos', descripcion: 'Completa tu primera sesión de estudio', logo: '🌱', puntosNecesarios: 50 },
  { nombre: 'Constancia', descripcion: 'Estudia tres días consecutivos', logo: '🔥', puntosNecesarios: 150 },
  { nombre: 'Disciplina', descripcion: 'Estudia cinco días consecutivos', logo: '🛡️', puntosNecesarios: 300 },
  { nombre: 'Estudiante dedicado', descripcion: 'Completa diez sesiones de estudio', logo: '📚', puntosNecesarios: 500 },
  { nombre: 'Maestro de las entregas', descripcion: 'Entrega todas las tareas de una semana a tiempo', logo: '🎯', puntosNecesarios: 800 },
  { nombre: 'Cazador de desafíos', descripcion: 'Completa tres desafíos semanales', logo: '🏆', puntosNecesarios: 1200 },
  { nombre: 'Leyenda académica', descripcion: 'Acumula 2000 puntos', logo: '👑', puntosNecesarios: 2000 },
];

async function sembrarInsignias() {
  for (const insignia of INSIGNIAS) {
    await prisma.insignia.upsert({
      where: { nombre: insignia.nombre },
      update: insignia,
      create: insignia,
    });
  }
  console.log(`Insignias: ${INSIGNIAS.length} listas`);
}

// El administrador se crea solo si se definen ADMIN_CORREO y ADMIN_PASSWORD.
async function sembrarAdmin() {
  const correo = process.env.ADMIN_CORREO?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!correo || !password) {
    console.log('Admin: omitido (define ADMIN_CORREO y ADMIN_PASSWORD para crearlo)');
    return;
  }

  const existente = await prisma.estudiante.findUnique({ where: { correo } });
  if (existente) {
    console.log(`Admin: ${correo} ya existe, no se modifica`);
    return;
  }

  await prisma.estudiante.create({
    data: {
      nombre: 'Administrador',
      correo,
      password: await hashPassword(password),
      rol: 'admin',
    },
  });
  console.log(`Admin: ${correo} creado`);
}

try {
  await sembrarInsignias();
  await sembrarAdmin();
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}