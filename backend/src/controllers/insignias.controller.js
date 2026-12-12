import { prisma } from '../lib/prisma.js';
import { serializarInsignia } from '../lib/serializadores.js';

// Catálogo completo de insignias (las que crea el administrador).
export async function listarCatalogo(_req, res) {
  const insignias = await prisma.insignia.findMany({ orderBy: { puntosNecesarios: 'asc' } });
  res.json(insignias.map(serializarInsignia));
}