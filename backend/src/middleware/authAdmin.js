import { prisma } from '../lib/prisma.js';
import { HttpError } from '../lib/errors.js';
import { verificarTokenAdmin } from '../lib/tokenAdmin.js';

export async function autenticarAdmin(req, _res, next) {
  try {
    const header = req.headers.authorization ?? '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) throw new HttpError(401, 'Token requerido');

    const payload = verificarTokenAdmin(token);
    if (!payload) throw new HttpError(401, 'Token inválido o expirado');

    const admin = await prisma.usuarioAdmin.findUnique({ where: { idAdmin: payload.idAdmin } });
    if (!admin) throw new HttpError(401, 'Administrador no encontrado');

    req.admin = admin;
    next();
  } catch (error) {
    next(error);
  }
}