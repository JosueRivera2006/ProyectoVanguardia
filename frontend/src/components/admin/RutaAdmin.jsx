import { Navigate, Outlet } from "react-router-dom";
import { AdminAuthProvider, useAdminAuth } from "../../context/AdminAuthContext";

// Provee la sesión de admin a todo lo que cuelga de /admin
export function AdminRoot() {
  return (
    <AdminAuthProvider>
      <Outlet />
    </AdminAuthProvider>
  );
}

// Bloquea las páginas del panel si no hay sesión de admin
function RutaAdmin() {
  const { admin, cargando } = useAdminAuth();
  if (cargando) return <p className="empty">Cargando...</p>;
  return admin ? <Outlet /> : <Navigate to="/login" replace />;
}

export default RutaAdmin;