import { prisma } from '../lib/prisma.js';
import { hashPassword } from '../lib/password.js';
import { ADMIN_PRINCIPAL } from '../config/adminPrincipal.js';

export async function asegurarAdminPrincipal() {
  const existe = await prisma.usuarioAdmin.findFirst({ where: { esPrincipal: true } });
  if (existe) return;

  await prisma.usuarioAdmin.create({
    data: {
      nombre: ADMIN_PRINCIPAL.nombre,
      correo: ADMIN_PRINCIPAL.correo.toLowerCase(),
      password: await hashPassword(ADMIN_PRINCIPAL.password),
      esPrincipal: true,
    },
  });
  console.log(`Administrador principal creado: ${ADMIN_PRINCIPAL.correo}`);
}