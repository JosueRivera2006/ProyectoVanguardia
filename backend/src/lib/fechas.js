export const MS_POR_DIA = 24 * 60 * 60 * 1000;

// Las columnas @db.Date se manejan como fechas a medianoche UTC.

// Fecha de "hoy" según la zona horaria del servidor (variable TZ), a medianoche UTC.
export function hoy() {
  const ahora = new Date();
  return new Date(
    Date.UTC(ahora.getFullYear(), ahora.getMonth(), ahora.getDate())
  );
}

// 'YYYY-MM-DD' -> Date (UTC) o null si no es una fecha real.
export function parsearFecha(texto) {
  if (typeof texto !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(texto)) {
    return null;
  }
  const fecha = new Date(`${texto}T00:00:00.000Z`);
  if (Number.isNaN(fecha.getTime()) || fecha.toISOString().slice(0, 10) !== texto) {
    return null;
  }
  return fecha;
}

// Acepta 'YYYY-MM-DD' o un date-time ISO 8601 completo.
export function parsearFechaHora(texto) {
  if (typeof texto !== 'string') return null;
  const fecha = new Date(texto);
  return Number.isNaN(fecha.getTime()) ? null : fecha;
}

// 'HH:MM' o 'HH:MM:SS' -> Date (1970-01-01 UTC) para columnas @db.Time.
export function parsearHora(texto) {
  const m =
    typeof texto === 'string' &&
    texto.match(/^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/);
  if (!m) return null;
  return new Date(Date.UTC(1970, 0, 1, Number(m[1]), Number(m[2]), Number(m[3] ?? 0)));
}

export const aFecha = (fecha) => (fecha ? fecha.toISOString().slice(0, 10) : null);
export const aHora = (fecha) => (fecha ? fecha.toISOString().slice(11, 19) : null);

export const minutosEntre = (inicio, fin) =>
  Math.round((fin.getTime() - inicio.getTime()) / 60000);

export const diasEntre = (desde, hasta) =>
  Math.round((hasta.getTime() - desde.getTime()) / MS_POR_DIA);