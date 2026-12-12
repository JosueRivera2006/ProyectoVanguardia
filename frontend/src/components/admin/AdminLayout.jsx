import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Button } from "../ui";
import { useAdminAuth } from "../../context/AdminAuthContext";

const ENLACES = [
  ["/admin/resumen", "📊 Resumen"],
  ["/admin/estudiantes", "🎓 Estudiantes"],
  ["/admin/administradores", "🛡️ Administradores"],
  ["/admin/desafios", "🏆 Desafíos"],
  ["/admin/insignias", "🏅 Insignias"],
];

function AdminLayout() {
  const { admin, logout } = useAdminAuth();
  const navigate = useNavigate();

  function salir() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="admin">
      <aside className="admin__side">
        <div className="admin__brand">Panel de administración</div>
        {ENLACES.map(([ruta, etiqueta]) => (
          <NavLink key={ruta} to={ruta} className={({ isActive }) => `admin__link${isActive ? " active" : ""}`}>
            {etiqueta}
          </NavLink>
        ))}
        <div className="admin__spacer" />
        <p className="item__sub">{admin.nombre}</p>
        <Button variant="secondary" size="sm" onClick={salir}>Cerrar sesión</Button>
      </aside>
      <main className="admin__main">
        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;