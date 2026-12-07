import { NavLink } from "react-router-dom";
import { cx } from "../../utils/cx";
import { ProgressBar } from "../ui";
import { enlacesNavegacion } from "../../utils/navegacion";
import { calcularNivel } from "../../utils/nivel";
import { useAuth } from "../../context/AuthContext";
import "./Sidebar.css";

function Sidebar({ abierto, onCerrar }) {
  const { usuario } = useAuth();
  const { nivel, puntosEnNivel, puntosPorNivel } = calcularNivel(usuario.totalPuntos);

  return (
    <>
      <div className={cx("sidebar-overlay", abierto && "sidebar-overlay--visible")} onClick={onCerrar} />

      <aside className={cx("sidebar", abierto && "sidebar--open")}>
        <div className="sidebar__brand">
          <span className="sidebar__logo" aria-hidden="true">⚡</span>
          <span className="sidebar__name">Plataforma de Estudio</span>
        </div>

        <nav className="sidebar__nav" aria-label="Navegación principal">
          {enlacesNavegacion.map((enlace) => (
            <NavLink key={enlace.ruta} to={enlace.ruta} className="sidebar__link">
              <span className="sidebar__icon" aria-hidden="true">{enlace.icono}</span>
              {enlace.etiqueta}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__level">
          <p className="sidebar__level-title">Nivel {nivel}</p>
          <ProgressBar value={puntosEnNivel} max={puntosPorNivel} size="sm" />
          <p className="sidebar__level-hint">
            {puntosPorNivel - puntosEnNivel} pts para el nivel {nivel + 1}
          </p>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;