import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);
const LONGITUD_HASH = 64;

// Formato almacenado: "<salt hex>:<hash hex>"
export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = await scryptAsync(password, salt, LONGITUD_HASH);
  return `${salt}:${hash.toString('hex')}`;
}

export async function verificarPassword(password, almacenado) {
  const [salt, hashHex] = String(almacenado ?? '').split(':');
  if (!salt || !hashHex) return false;

  const esperado = Buffer.from(hashHex, 'hex');
  if (esperado.length !== LONGITUD_HASH) return false;

  const obtenido = await scryptAsync(password, salt, LONGITUD_HASH);
  return timingSafeEqual(obtenido, esperado);
}