import { firmarToken, verificarToken } from './jwt.js';

const OCHO_HORAS = 8 * 60 * 60; // en segundos

// Sin "sub" ni "rol": así el token de admin no se confunde con uno de estudiante.
export const firmarTokenAdmin = (idAdmin) =>
  firmarToken({ tipo: 'admin', idAdmin }, OCHO_HORAS);

// Devuelve el payload si es un token de admin válido; si no, null.
export function verificarTokenAdmin(token) {
  const payload = verificarToken(token);
  return payload?.tipo === 'admin' && Number.isInteger(payload.idAdmin) ? payload : null;
}