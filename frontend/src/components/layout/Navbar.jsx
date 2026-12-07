import { Link, useNavigate } from "react-router-dom";
import { Avatar, Button } from "../ui";
import { calcularNivel } from "../../utils/nivel";
import { useAuth } from "../../context/AuthContext";
import "./Navbar.css";

function Navbar({ onAbrirMenu }) {
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const { nivel } = calcularNivel(usuario.totalPuntos);

  return (
    <header className="navbar">
      <button type="button" className="navbar__menu" onClick={onAbrirMenu} aria-label="Abrir menú">
        ☰
      </button>

      <div className="navbar__spacer" />

      <Button size="sm" variant="secondary" icon="＋" onClick={() => navigate("/tareas")}>
        <span className="navbar__label">Tarea</span>
      </Button>
      <Button size="sm" icon="▶" onClick={() => navigate("/pomodoro")}>
        <span className="navbar__label">Sesión</span>
      </Button>

      <Link to="/perfil" className="navbar__profile">
        <Avatar nombre={usuario.nombre} size="sm" />
        <span className="navbar__profile-text">
          <span className="navbar__profile-name">{usuario.nombre}</span>
          <span className="navbar__profile-level">Nivel {nivel}</span>
        </span>
      </Link>
    </header>
  );
}

export default Navbar;