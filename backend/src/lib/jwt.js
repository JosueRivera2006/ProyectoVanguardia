import { createHmac, timingSafeEqual } from 'node:crypto';

// JWT HS256 mínimo, sin dependencias externas.

const DURACION_POR_DEFECTO = 7 * 24 * 60 * 60; // 7 días, en segundos

function obtenerSecreto() {
  const secreto = process.env.JWT_SECRET;
  if (secreto) return secreto;

  if (process.env.NODE_ENV === 'production') {
    throw new Error('Falta la variable de entorno JWT_SECRET');
  }
  console.warn(
    '[auth] JWT_SECRET no definido: usando un secreto de desarrollo. No lo uses en producción.'
  );
  return 'secreto-de-desarrollo-no-usar-en-produccion';
}

const SECRETO = obtenerSecreto();

const codificar = (valor) =>
  Buffer.from(typeof valor === 'string' ? valor : JSON.stringify(valor)).toString(
    'base64url'
  );

const firmar = (contenido) =>
  createHmac('sha256', SECRETO).update(contenido).digest();

export function firmarToken(payload, duracionSegundos = DURACION_POR_DEFECTO) {
  const ahora = Math.floor(Date.now() / 1000);
  const contenido = `${codificar({ alg: 'HS256', typ: 'JWT' })}.${codificar({
    ...payload,
    iat: ahora,
    exp: ahora + duracionSegundos,
  })}`;
  return `${contenido}.${firmar(contenido).toString('base64url')}`;
}

// Devuelve el payload si el token es válido y no ha expirado; si no, null.
export function verificarToken(token) {
  if (typeof token !== 'string') return null;

  const partes = token.split('.');
  if (partes.length !== 3) return null;
  const [cabeceraB64, payloadB64, firmaB64] = partes;

  try {
    const cabecera = JSON.parse(Buffer.from(cabeceraB64, 'base64url').toString());
    if (cabecera.alg !== 'HS256') return null;

    const esperada = firmar(`${cabeceraB64}.${payloadB64}`);
    const recibida = Buffer.from(firmaB64, 'base64url');
    if (
      recibida.length !== esperada.length ||
      !timingSafeEqual(recibida, esperada)
    ) {
      return null;
    }

    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString());
    if (typeof payload.exp !== 'number' || payload.exp < Date.now() / 1000) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}