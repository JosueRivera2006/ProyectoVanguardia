import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { adminApi, tokenAdmin } from "../lib/adminApi";

const Ctx = createContext(null);

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [cargando, setCargando] = useState(Boolean(tokenAdmin.obtener()));

  useEffect(() => {
    if (!tokenAdmin.obtener()) return;
    adminApi
      .perfil()
      .then(setAdmin)
      .catch(() => tokenAdmin.borrar())
      .finally(() => setCargando(false));
  }, []);

  const login = useCallback(async (correo, password) => {
    const r = await adminApi.login(correo, password);
    tokenAdmin.guardar(r.token);
    setAdmin(r.admin);
  }, []);

  const logout = useCallback(() => {
    tokenAdmin.borrar();
    setAdmin(null);
  }, []);

  return <Ctx.Provider value={{ admin, cargando, login, logout }}>{children}</Ctx.Provider>;
}

export const useAdminAuth = () => useContext(Ctx);