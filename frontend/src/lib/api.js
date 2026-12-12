// Cliente HTTP del backend. Vite redirige /api -> backend (vite.config.js),
// por eso se usan rutas relativas y no hace falta CORS.
const BASE = "/api";
const CLAVE = "sesion";

export function leerSesion() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE)) ?? null;
  } catch {
    return null;
  }
}
export const guardarSesion = (sesion) => localStorage.setItem(CLAVE, JSON.stringify(sesion));
export const borrarSesion = () => localStorage.removeItem(CLAVE);

export class ApiError extends Error {
  constructor(status, mensaje) {
    super(mensaje);
    this.status = status;
  }
}

export async function api(ruta, { method = "GET", body, auth = true } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json; charset=UTF-8";
  const token = leerSesion()?.token;
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE}${ruta}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const datos = await res.json().catch(() => null);

  if (!res.ok) {
    if (res.status === 401 && auth) {
      borrarSesion();
      window.location.assign("/login");
    }
    // El backend responde { error: "mensaje" }
    throw new ApiError(res.status, datos?.error ?? `Error ${res.status}`);
  }
  return datos;
}

// ---- Endpoints ----
const est = (id) => `/estudiantes/${id}`;

export const auth = {
  login: (correo, password) => api("/auth/login", { method: "POST", auth: false, body: { correo, password } }),
  registro: (nombre, correo, password) =>
    api("/auth/registro", { method: "POST", auth: false, body: { nombre, correo, password } }),
};

export const ranking = {
  listar: ({ soloAmigos = false, limite } = {}) => {
    const q = new URLSearchParams();
    if (soloAmigos) q.set("soloAmigos", "true");
    if (limite) q.set("limite", limite);
    return api(`/ranking${q.size ? `?${q}` : ""}`);
  },
};


export const amistades = {
  listar: (id) => api(`${est(id)}/amistades`),

  enviar: (id, correo) =>
    api(`${est(id)}/amistades`, {
      method: "POST",
      body: { correo: correo.trim().toLowerCase() },
    }),

  responder: (id, idAmistad, estado) =>
    api(`${est(id)}/amistades/${idAmistad}`, {
      method: "PATCH",
      body: { estado },
    }), // "aceptada" | "rechazada"
};


export const estudiantes = {
  obtener: (id) => api(est(id)),
  actualizar: (id, datos) => api(est(id), { method: "PUT", body: datos }),
  estadisticas: (id) => api(`${est(id)}/estadisticas`),
  insignias: (id) => api(`${est(id)}/insignias`),
  racha: (id) => api(`${est(id)}/racha`),
};

export const desafios = {
  disponibles: () => api("/desafios"),
  mios: (id) => api(`${est(id)}/desafios`),
  unirse: (id, idDesafio) => api(`${est(id)}/desafios`, { method: "POST", body: { idDesafio } }),
};

export const materias = {
  listar: (id) => api(`${est(id)}/materias`),
  crear: (id, d) => api(`${est(id)}/materias`, { method: "POST", body: d }),
  actualizar: (id, idMateria, d) => api(`${est(id)}/materias/${idMateria}`, { method: "PUT", body: d }),
  eliminar: (id, idMateria) => api(`${est(id)}/materias/${idMateria}`, { method: "DELETE" }),
};

export const tareas = {
  listar: (id, idMateria) => api(`${est(id)}/materias/${idMateria}/tareas`),
  crear: (id, idMateria, d) => api(`${est(id)}/materias/${idMateria}/tareas`, { method: "POST", body: d }),
  actualizar: (id, idMateria, idTarea, d) =>
    api(`${est(id)}/materias/${idMateria}/tareas/${idTarea}`, { method: "PUT", body: d }),
  eliminar: (id, idMateria, idTarea) =>
    api(`${est(id)}/materias/${idMateria}/tareas/${idTarea}`, { method: "DELETE" }),
};

export const examenes = {
  listar: (id, idMateria) => api(`${est(id)}/materias/${idMateria}/examenes`),
  crear: (id, idMateria, d) => api(`${est(id)}/materias/${idMateria}/examenes`, { method: "POST", body: d }),
  actualizar: (id, idMateria, idExamen, d) =>
    api(`${est(id)}/materias/${idMateria}/examenes/${idExamen}`, { method: "PUT", body: d }),
  eliminar: (id, idMateria, idExamen) =>
    api(`${est(id)}/materias/${idMateria}/examenes/${idExamen}`, { method: "DELETE" }),
};

export const metas = {
  listar: (id) => api(`${est(id)}/metas`),
  crear: (id, d) => api(`${est(id)}/metas`, { method: "POST", body: d }),
  actualizar: (id, idMeta, d) => api(`${est(id)}/metas/${idMeta}`, { method: "PATCH", body: d }),
  eliminar: (id, idMeta) => api(`${est(id)}/metas/${idMeta}`, { method: "DELETE" }),
};

export const sesiones = {
  listar: (id) => api(`${est(id)}/sesiones`),
  registrar: (id, d) => api(`${est(id)}/sesiones`, { method: "POST", body: d }),
};

export const insignias = {
  listar: () => api("/insignias"),
};