import { prisma } from '../lib/prisma.js';
import { HttpError, badRequest, notFound } from '../lib/errors.js';
import { correo as validarCorreo, cuerpo, entero, idDeTexto } from '../lib/validar.js';
import { hashPassword, verificarPassword } from '../lib/password.js';
import { firmarTokenAdmin } from '../lib/tokenAdmin.js';

// Validaciones locales
const texto = (v, nombre, max) => {
  if (typeof v !== 'string' || !v.trim()) throw badRequest(`${nombre} es obligatorio`);
  if (v.trim().length > max) throw badRequest(`${nombre} no puede superar ${max} caracteres`);
  return v.trim();
};
const textoOpcional = (v, nombre, max) => (v == null || v === '' ? null : texto(v, nombre, max));
const correo = (v) => {
  const c = texto(v, 'correo', 150).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c)) throw badRequest('correo no es válido');
  return c;
};
const clave = (v) => {
  if (typeof v !== 'string' || v.length < 8 || v.length > 200) {
    throw badRequest('La contraseña debe tener entre 8 y 200 caracteres');
  }
  return v;
};
const fecha = (v, nombre) => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(v))) {
    throw badRequest(`${nombre} debe tener formato AAAA-MM-DD`);
  }
  return new Date(v);
};
const aFecha = (d) => d.toISOString().slice(0, 10);

function manejarError(error, mensajeConflicto) {
  if (error?.code === 'P2002') throw new HttpError(409, mensajeConflicto);
  if (error?.code === 'P2025') throw notFound('Registro no encontrado');
  throw error;
}

// Serializadores
const serializarAdmin = (a) => ({
  idAdmin: a.idAdmin,
  nombre: a.nombre,
  correo: a.correo,
  esPrincipal: a.esPrincipal,
  creadoEn: a.creadoEn.toISOString(),
});

const serializarEstudianteAdmin = (e) => ({
  idEstudiante: e.idEstudiante,
  nombre: e.nombre,
  correo: e.correo,
  rol: e.rol,
  totalPuntos: e.totalPuntos,
  rachaActual: e.rachaActual,
  rachaMax: e.rachaMax,
  materias: e._count.materias,
  sesiones: e._count.sesiones,
});

const serializarDesafio = (d) => ({
  idDesafio: d.idDesafio,
  nombre: d.nombre,
  descripcion: d.descripcion,
  fechaInicio: aFecha(d.fechaInicio),
  fechaFin: aFecha(d.fechaFin),
  puntosRecompensa: d.puntosRecompensa,
  participantes: d._count.participantes,
});

const serializarInsigniaAdmin = (i) => ({
  idInsignia: i.idInsignia,
  nombre: i.nombre,
  descripcion: i.descripcion,
  logo: i.logo,
  puntosNecesarios: i.puntosNecesarios,
  obtenidaPor: i._count.estudiantes,
});

// Sesión
export async function login(req, res) {
  const body = cuerpo(req);
  const admin = await prisma.usuarioAdmin.findUnique({ where: { correo: correo(body.correo) } });
  if (!admin || typeof body.password !== 'string' || !(await verificarPassword(body.password, admin.password))) {
    throw new HttpError(401, 'Credenciales incorrectas');
  }
  res.json({ token: firmarTokenAdmin(admin.idAdmin), admin: serializarAdmin(admin) });
}

export const perfil = (req, res) => res.json(serializarAdmin(req.admin));

export async function resumen(_req, res) {
  const [estudiantes, administradores, desafios, insignias, sesiones] = await Promise.all([
    prisma.estudiante.count(),
    prisma.usuarioAdmin.count(),
    prisma.desafio.count(),
    prisma.insignia.count(),
    prisma.sesionEstudio.count(),
  ]);
  res.json({ estudiantes, administradores, desafios, insignias, sesiones });
}

// Administradores
export async function listarAdministradores(_req, res) {
  const admins = await prisma.usuarioAdmin.findMany({ orderBy: { idAdmin: 'asc' } });
  res.json(admins.map(serializarAdmin));
}

export async function crearAdministrador(req, res) {
  const body = cuerpo(req);
  const data = {
    nombre: texto(body.nombre, 'nombre', 100),
    correo: correo(body.correo),
    password: await hashPassword(clave(body.password)),
  };
  try {
    const admin = await prisma.usuarioAdmin.create({ data });
    res.status(201).json(serializarAdmin(admin));
  } catch (error) {
    manejarError(error, 'Ya existe un administrador con ese correo');
  }
}

export async function eliminarAdministrador(req, res) {
  const id = idDeTexto(req.params.id, 'id');
  if (id === req.admin.idAdmin) throw badRequest('No puedes eliminar tu propia cuenta');

  const admin = await prisma.usuarioAdmin.findUnique({ where: { idAdmin: id } });
  if (!admin) throw notFound('Administrador no encontrado');
  if (admin.esPrincipal) throw new HttpError(403, 'No se puede eliminar al administrador principal');

  await prisma.usuarioAdmin.delete({ where: { idAdmin: id } });
  res.status(204).end();
}

// Estudiantes
const contarEstudiante = { _count: { select: { materias: true, sesiones: true } } };

export async function listarEstudiantes(_req, res) {
  const estudiantes = await prisma.estudiante.findMany({
    orderBy: { idEstudiante: 'asc' },
    include: contarEstudiante,
  });
  res.json(estudiantes.map(serializarEstudianteAdmin));
}

export async function crearEstudiante(req, res) {
  const body = cuerpo(req);
  const data = {
    nombre: texto(body.nombre, 'nombre', 100),
    correo: validarCorreo(body.correo, 'correo', { requerido: true }),
    password: await hashPassword(clave(body.password)),
  };
  try {
    const estudiante = await prisma.estudiante.create({ data, include: contarEstudiante });
    res.status(201).json(serializarEstudianteAdmin(estudiante));
  } catch (error) {
    manejarError(error, 'Ya existe un estudiante con ese correo');
  }
}

export async function actualizarEstudiante(req, res) {
  const id = idDeTexto(req.params.id, 'id');
  const body = cuerpo(req);
  const data = {
    nombre: texto(body.nombre, 'nombre', 100),
    correo: validarCorreo(body.correo, 'correo', { requerido: true }),
  };
  if (body.password) data.password = await hashPassword(clave(body.password));

  try {
    const estudiante = await prisma.estudiante.update({
      where: { idEstudiante: id },
      data,
      include: contarEstudiante,
    });
    res.json(serializarEstudianteAdmin(estudiante));
  } catch (error) {
    manejarError(error, 'El correo ya está registrado');
  }
}

// Borra también sus materias, sesiones, metas, insignias y amistades (onDelete: Cascade).
export async function eliminarEstudiante(req, res) {
  const id = idDeTexto(req.params.id, 'id');
  try {
    await prisma.estudiante.delete({ where: { idEstudiante: id } });
    res.status(204).end();
  } catch (error) {
    manejarError(error);
  }
}

// Desafíos
const contarDesafio = { _count: { select: { participantes: true } } };

function datosDesafio(body) {
  const fechaInicio = fecha(body.fechaInicio, 'fechaInicio');
  const fechaFin = fecha(body.fechaFin, 'fechaFin');
  if (fechaFin < fechaInicio) throw badRequest('fechaFin no puede ser anterior a fechaInicio');
  return {
    nombre: texto(body.nombre, 'nombre', 100),
    descripcion: textoOpcional(body.descripcion, 'descripcion', 2000),
    fechaInicio,
    fechaFin,
    puntosRecompensa: entero(body.puntosRecompensa, 'puntosRecompensa', { min: 0, requerido: true }),
  };
}

export async function listarDesafios(_req, res) {
  const desafios = await prisma.desafio.findMany({ orderBy: { idDesafio: 'desc' }, include: contarDesafio });
  res.json(desafios.map(serializarDesafio));
}

export async function crearDesafio(req, res) {
  const desafio = await prisma.desafio.create({ data: datosDesafio(cuerpo(req)), include: contarDesafio });
  res.status(201).json(serializarDesafio(desafio));
}

export async function actualizarDesafio(req, res) {
  const id = idDeTexto(req.params.id, 'id');
  try {
    const desafio = await prisma.desafio.update({
      where: { idDesafio: id },
      data: datosDesafio(cuerpo(req)),
      include: contarDesafio,
    });
    res.json(serializarDesafio(desafio));
  } catch (error) {
    manejarError(error);
  }
}

export async function eliminarDesafio(req, res) {
  const id = idDeTexto(req.params.id, 'id');
  try {
    await prisma.desafio.delete({ where: { idDesafio: id } });
    res.status(204).end();
  } catch (error) {
    manejarError(error);
  }
}

// Insignias
const contarInsignia = { _count: { select: { estudiantes: true } } };

const datosInsignia = (body) => ({
  nombre: texto(body.nombre, 'nombre', 100),
  descripcion: texto(body.descripcion, 'descripcion', 255),
  logo: texto(body.logo, 'logo', 255),
  puntosNecesarios: entero(body.puntosNecesarios, 'puntosNecesarios', { min: 0, requerido: true }),
});

export async function listarInsignias(_req, res) {
  const insignias = await prisma.insignia.findMany({
    orderBy: { puntosNecesarios: 'asc' },
    include: contarInsignia,
  });
  res.json(insignias.map(serializarInsigniaAdmin));
}

export async function crearInsignia(req, res) {
  try {
    const insignia = await prisma.insignia.create({ data: datosInsignia(cuerpo(req)), include: contarInsignia });
    res.status(201).json(serializarInsigniaAdmin(insignia));
  } catch (error) {
    manejarError(error, 'Ya existe una insignia con ese nombre');
  }
}

export async function actualizarInsignia(req, res) {
  const id = idDeTexto(req.params.id, 'id');
  try {
    const insignia = await prisma.insignia.update({
      where: { idInsignia: id },
      data: datosInsignia(cuerpo(req)),
      include: contarInsignia,
    });
    res.json(serializarInsigniaAdmin(insignia));
  } catch (error) {
    manejarError(error, 'Ya existe una insignia con ese nombre');
  }
}

export async function eliminarInsignia(req, res) {
  const id = idDeTexto(req.params.id, 'id');
  try {
    await prisma.insignia.delete({ where: { idInsignia: id } });
    res.status(204).end();
  } catch (error) {
    manejarError(error);
  }
}