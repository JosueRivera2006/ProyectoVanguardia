import { prisma } from '../lib/prisma.js';
import { HttpError } from '../lib/errors.js';
import { firmarToken } from '../lib/jwt.js';
import { hashPassword, verificarPassword } from '../lib/password.js';
import { serializarEstudiante } from '../lib/serializadores.js';
import { correo, cuerpo, texto } from '../lib/validar.js';

export async function registro(req, res) {
  const body = cuerpo(req);
  const nombre = texto(body.nombre, 'nombre', { max: 100, requerido: true });
  const email = correo(body.correo, 'correo', { requerido: true });
  // La contraseña se usa tal cual (sin recortar espacios) para que coincida con el login.
  const password = body.password;
  if (typeof password !== 'string' || !password) {
    throw new HttpError(400, 'password es requerido');
  }
  if (password.length < 8 || password.length > 200) {
    throw new HttpError(400, 'password debe tener entre 8 y 200 caracteres');
  }

  try {
    const estudiante = await prisma.estudiante.create({
      data: { nombre, correo: email, password: await hashPassword(password) },
    });
    res.status(201).json(serializarEstudiante(estudiante));
  } catch (error) {
    if (error?.code === 'P2002') {
      throw new HttpError(409, 'El correo ya está registrado');
    }
    throw error;
  }
}

export async function login(req, res) {
  const body = cuerpo(req);
  const email = correo(body.correo, 'correo', { requerido: true });
  if (typeof body.password !== 'string' || !body.password) {
    throw new HttpError(400, 'password es requerido');
  }

  const estudiante = await prisma.estudiante.findUnique({
    where: { correo: email },
  });

  // Mismo mensaje si no existe el correo o si la contraseña no coincide.
  if (
    !estudiante ||
    !(await verificarPassword(body.password, estudiante.password))
  ) {
    throw new HttpError(401, 'Credenciales incorrectas');
  }

  const token = firmarToken({
    sub: String(estudiante.idEstudiante),
    rol: estudiante.rol,
  });

  res.json({ token, estudiante: { ...serializarEstudiante(estudiante), rol: estudiante.rol } });
}