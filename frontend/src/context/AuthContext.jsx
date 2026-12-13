import { createContext, useCallback, useContext, useMemo, useState, useEffect } from "react";
import { auth, borrarSesion, estudiantes, guardarSesion, leerSesion } from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [sesion, setSesion] = useState(leerSesion); // { token, estudiante } | null

  const iniciarSesion = useCallback(async (correo, password) => {
    const datos = await auth.login(correo, password); // { token, estudiante }
    guardarSesion(datos);
    setSesion(datos);
  }, []);

  const registrar = useCallback(
    async (nombre, correo, password) => {
      const creado = await auth.registro(nombre, correo, password);
      if (creado?.esAdmin || creado?.rol === "admin") {
        return { esAdmin: true };
      }
      await iniciarSesion(correo, password);
      return { esAdmin: false };
    },
    [iniciarSesion]
  );

  const cerrarSesion = useCallback(() => {
    borrarSesion();
    setSesion(null);
  }, []);

  const refrescarUsuario = useCallback(async () => {
  const actual = leerSesion();
  if (!actual) return;
  const estudiante = await estudiantes.obtener(actual.estudiante.idEstudiante);
  const nueva = { ...actual, estudiante: { ...actual.estudiante, ...estudiante } };
  guardarSesion(nueva);
  setSesion(nueva);
}, []);

  const value = useMemo(
    () => ({
      usuario: sesion?.estudiante ?? null,
      idEstudiante: sesion?.estudiante?.idEstudiante ?? null,
      esAdmin: sesion?.estudiante?.rol === "admin",
      iniciarSesion,
      registrar,
      cerrarSesion,
      refrescarUsuario,
    }),
    [sesion, iniciarSesion, registrar, cerrarSesion]
  );

  const tema = sesion?.estudiante?.disenoTema ?? "base";
  useEffect(() => {
    document.documentElement.dataset.tema = tema;
  }, [tema]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
}