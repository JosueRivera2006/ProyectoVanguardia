const pad = (n) => String(n).padStart(2, "0");

export const HOY = (() => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
})();
export const aFecha = (f) => new Date(`${f}T00:00:00`);
export const aTexto = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const diasHasta = (f) => Math.round((aFecha(f) - aFecha(HOY)) / 86400000);

export function sumarDias(f, n) {
  const d = aFecha(f);
  d.setDate(d.getDate() + n);
  return aTexto(d);
}

export function lunesDe(f) {
  const d = aFecha(f);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return aTexto(d);
}

export const formatearFecha = (f) =>
  aFecha(f).toLocaleDateString("es-HN", { day: "numeric", month: "short" });

export function minutosSesion(s) {
  const [h1, m1] = s.horaInicio.split(":").map(Number);
  const [h2, m2] = s.horaFin.split(":").map(Number);
  return h2 * 60 + m2 - (h1 * 60 + m1);
}

export function formatearMinutos(min) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? `${h} h ${m} min` : `${m} min`;
}