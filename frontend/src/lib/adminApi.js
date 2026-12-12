const BASE = "/api/admin";
const CLAVE = "adminToken";

export const tokenAdmin = {
  obtener: () => localStorage.getItem(CLAVE),
  guardar: (t) => localStorage.setItem(CLAVE, t),
  borrar: () => localStorage.removeItem(CLAVE),
};

async function pedir(metodo, ruta, cuerpo) {
  const token = tokenAdmin.obtener();
  const res = await fetch(`${BASE}${ruta}`, {
    method: metodo,
    headers: {
      ...(cuerpo ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  });
  if (res.status === 204) return null;
  const datos = await res.json().catch(() => ({}));
  if (!res.ok) {
    // Token vencido o inválido: limpiar y volver al login (en /login un 401 son credenciales malas)
    if (res.status === 401 && ruta !== "/login") {
      tokenAdmin.borrar();
      window.location.assign("/login");
    }
    const err = new Error(datos.error || "Error del servidor");
    err.status = res.status;
    throw err;
  }
  return datos;
}

const crud = (recurso) => ({
  listar: () => pedir("GET", `/${recurso}`),
  crear: (datos) => pedir("POST", `/${recurso}`, datos),
  actualizar: (id, datos) => pedir("PUT", `/${recurso}/${id}`, datos),
  eliminar: (id) => pedir("DELETE", `/${recurso}/${id}`),
});

export const adminApi = {
  login: (correo, password) => pedir("POST", "/login", { correo, password }),
  perfil: () => pedir("GET", "/me"),
  resumen: () => pedir("GET", "/resumen"),
  administradores: crud("administradores"),
  estudiantes: crud("estudiantes"),
  desafios: crud("desafios"),
  insignias: crud("insignias"),
};

// Devuelve true si las credenciales son de un administrador (y deja la sesión guardada).
// Cualquier fallo devuelve false para no bloquear el login de estudiantes.
export async function intentarLoginAdmin(correo, password) {
  try {
    const r = await adminApi.login(correo, password);
    tokenAdmin.guardar(r.token);
    return true;
  } catch {
    return false;
  }
}