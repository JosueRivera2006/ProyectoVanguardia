import { badRequest } from './errors.js';
import {
  parsearFecha,
  parsearFechaHora,
  parsearHora,
} from './fechas.js';

/**
 * @typedef {{ requerido?: boolean, nulo?: boolean }} Opciones
 * @typedef {Opciones & { max?: number }} OpcionesTexto
 * @typedef {Opciones & { min?: number, max?: number }} OpcionesNumero
 */

// Todos los validadores devuelven:
//  - undefined si el campo no vino y no es requerido (para actualizaciones parciales)
//  - null si vino null y se permite (nulo: true)
//  - el valor ya convertido en cualquier otro caso
// y lanzan un error 400 si el valor es inválido.

/** @param {Opciones} [config] */
function ausente(valor, campo, config = {}) {
  const { requerido = false, nulo = false } = config;
  if (valor === undefined) {
    if (requerido) throw badRequest(`${campo} es requerido`);
    return { listo: true, valor: undefined };
  }
  if (valor === null) {
    if (nulo) return { listo: true, valor: null };
    throw badRequest(`${campo} no puede ser nulo`);
  }
  return { listo: false };
}

export function cuerpo(req) {
  const body = req.body;
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw badRequest('El cuerpo de la petición debe ser un objeto JSON');
  }
  return body;
}

/** @param {OpcionesTexto} [config] */
export function texto(valor, campo, config = {}) {
  const { max = 255, ...opciones } = config;
  const r = ausente(valor, campo, opciones);
  if (r.listo) return r.valor;

  if (typeof valor !== 'string') throw badRequest(`${campo} debe ser texto`);
  const limpio = valor.trim();
  if (!limpio) {
    if (opciones.nulo) return null;
    throw badRequest(`${campo} no puede estar vacío`);
  }
  if (limpio.length > max) {
    throw badRequest(`${campo} no puede superar ${max} caracteres`);
  }
  return limpio;
}

/** @param {Opciones} [opciones] */
export function correo(valor, campo = 'correo', opciones = {}) {
  const limpio = texto(valor, campo, { max: 150, ...opciones });
  if (typeof limpio !== 'string') return limpio;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(limpio)) {
    throw badRequest(`${campo} no es un correo válido`);
  }
  return limpio.toLowerCase();
}

/** @param {OpcionesNumero} [config] */
export function entero(valor, campo, config = {}) {
  const { min, max, ...opciones } = config;
  const r = ausente(valor, campo, opciones);
  if (r.listo) return r.valor;

  if (typeof valor !== 'number' || !Number.isInteger(valor)) {
    throw badRequest(`${campo} debe ser un número entero`);
  }
  if (min !== undefined && valor < min) {
    throw badRequest(`${campo} debe ser mayor o igual a ${min}`);
  }
  if (max !== undefined && valor > max) {
    throw badRequest(`${campo} debe ser menor o igual a ${max}`);
  }
  return valor;
}

/** @param {OpcionesNumero} [config] */
export function numero(valor, campo, config = {}) {
  const { min, max, ...opciones } = config;
  const r = ausente(valor, campo, opciones);
  if (r.listo) return r.valor;

  if (typeof valor !== 'number' || !Number.isFinite(valor)) {
    throw badRequest(`${campo} debe ser un número`);
  }
  if (min !== undefined && valor < min) {
    throw badRequest(`${campo} debe ser mayor o igual a ${min}`);
  }
  if (max !== undefined && valor > max) {
    throw badRequest(`${campo} debe ser menor o igual a ${max}`);
  }
  return valor;
}

/** @param {Opciones} [opciones] */
export function opcion(valor, campo, permitidos, opciones = {}) {
  const r = ausente(valor, campo, opciones);
  if (r.listo) return r.valor;

  if (!permitidos.includes(valor)) {
    throw badRequest(`${campo} debe ser uno de: ${permitidos.join(', ')}`);
  }
  return valor;
}

/** @param {Opciones} [opciones] */
export function fecha(valor, campo, opciones = {}) {
  const r = ausente(valor, campo, opciones);
  if (r.listo) return r.valor;

  const parseada = parsearFecha(valor);
  if (!parseada) throw badRequest(`${campo} debe tener el formato YYYY-MM-DD`);
  return parseada;
}

/** @param {Opciones} [opciones] */
export function fechaHora(valor, campo, opciones = {}) {
  const r = ausente(valor, campo, opciones);
  if (r.listo) return r.valor;

  const parseada = parsearFechaHora(valor);
  if (!parseada) {
    throw badRequest(`${campo} debe ser una fecha y hora ISO 8601 válida`);
  }
  return parseada;
}

/** @param {Opciones} [opciones] */
export function hora(valor, campo, opciones = {}) {
  const r = ausente(valor, campo, opciones);
  if (r.listo) return r.valor;

  const parseada = parsearHora(valor);
  if (!parseada) throw badRequest(`${campo} debe tener el formato HH:MM`);
  return parseada;
}

// Id positivo recibido en la URL o en la query (siempre llega como texto).
export function idDeTexto(valor, campo) {
  const n = typeof valor === 'string' && /^\d+$/.test(valor) ? Number(valor) : NaN;
  if (!Number.isSafeInteger(n) || n <= 0) {
    throw badRequest(`${campo} inválido`);
  }
  return n;
}

// Quita las claves con valor undefined (para actualizaciones parciales en Prisma).
/** @returns {any} */
export function sinUndefined(objeto) {
  return Object.fromEntries(
    Object.entries(objeto).filter(([, v]) => v !== undefined)
  );
}