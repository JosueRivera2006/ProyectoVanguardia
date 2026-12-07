import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Sin sesión, manda al login. Con sesión, muestra las rutas hijas.
function RutaProtegida() {
  const { usuario } = useAuth();
  return usuario ? <Outlet /> : <Navigate to="/login" replace />;
}

export default RutaProtegida;
