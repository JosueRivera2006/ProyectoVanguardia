import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import PageHeader from "../components/layout/PageHeader";
import { Card, Button, Avatar, Badge, Input } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { estudiantes as estudiantesApi, metas as metasApi } from "../lib/api";
import { calcularNivel } from "../utils/nivel";
import { HOY, lunesDe, sumarDias } from "../utils/fechas";
import SelectorDiseno from "../components/SelectorDiseno";
import { clasesPerfil } from "../utils/personalizacion";

function Perfil() {
  const navigate = useNavigate();
  const { idEstudiante, cerrarSesion, refrescarUsuario } = useAuth();
  const [perfil, setPerfil] = useState(null);
  const [insignias, setInsignias] = useState([]);
  const [metaSemana, setMetaSemana] = useState(null);
  const [form, setForm] = useState({ nombre: "", correo: "" });
  const [horas, setHoras] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  const cargar = useCallback(async () => {
    try {
      const [p, ins, metas] = await Promise.all([
        estudiantesApi.obtener(idEstudiante),
        estudiantesApi.insignias(idEstudiante),
        metasApi.listar(idEstudiante),
      ]);
      const meta = metas.find((m) => m.estado === "pendiente" && HOY >= m.fechaInicio && HOY <= m.fechaFinalizacion) ?? null;
      setPerfil(p);
      setInsignias(ins);
      setMetaSemana(meta);
      setForm({ nombre: p.nombre, correo: p.correo });
      setHoras(meta ? String(meta.valorObjetivo) : "");
    } catch (err) {
      setError(err.message);
    }
  }, [idEstudiante]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function elegirDiseno(campo, id) {
    setMensaje("");
    setError("");
    try {
      await estudiantesApi.actualizar(idEstudiante, { [campo]: id });
      await refrescarUsuario();
      await cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  async function guardarPerfil() {
    setMensaje("");
    setError("");
    try {
      await estudiantesApi.actualizar(idEstudiante, { nombre: form.nombre, correo: form.correo });
      await refrescarUsuario();
      await cargar();
      setMensaje("Cambios guardados");
    } catch (err) {
      setError(err.message); // 409 "El correo ya está registrado"
    }
  }

  async function guardarMeta() {
    setMensaje("");
    setError("");
    const h = Number(horas);
    if (!h || h <= 0) return setError("Ingresa un número de horas mayor que 0");
    const descripcion = `Estudiar ${h} horas esta semana`;
    try {
      if (metaSemana) {
        await metasApi.actualizar(idEstudiante, metaSemana.idMeta, { valorObjetivo: h, descripcion });
      } else {
        const lunes = lunesDe(HOY);
        await metasApi.crear(idEstudiante, {
          descripcion,
          valorObjetivo: h,
          fechaInicio: lunes,
          fechaFinalizacion: sumarDias(lunes, 6),
        });
      }
      await cargar();
      setMensaje("Objetivo guardado");
    } catch (err) {
      setError(err.message);
    }
  }

  if (!perfil) return error ? <p className="field__message field__message--error">{error}</p> : <p className="empty">Cargando...</p>;

  const { nivel } = calcularNivel(perfil.totalPuntos);

  return (
    <>
      <PageHeader titulo="Perfil y configuración" descripcion="Tu información y preferencias." />

      {error && <p className="field__message field__message--error">{error}</p>}
      {mensaje && <p className="item__sub">✓ {mensaje}</p>}

      <div className="perfil-grid">
        <div className="stack">
          <Card>
            <div className={`perfil-head ${clasesPerfil(perfil)}`}>
              <span style={{ borderRadius: "50%", boxShadow: "0 0 0 4px var(--marco, transparent)" }}>
                <Avatar nombre={perfil.nombre} size="lg" />
              </span>
              <h2>{perfil.nombre}</h2>
              <p className="text-muted">{perfil.correo}</p>
              <div className="row">
                <Badge variant="primary">Nivel {nivel}</Badge>
                <Badge variant="warning">⭐ {perfil.totalPuntos} pts</Badge>
                <Badge variant="danger">🔥 {perfil.rachaActual}</Badge>
              </div>
              <Button variant="secondary" size="sm" onClick={() => { cerrarSesion(); navigate("/login"); }}>
                Cerrar sesión
              </Button>
            </div>
          </Card>

          <Card title="Insignias obtenidas">
            <div className="row" style={{ gap: "var(--space-4)" }}>
              {insignias.length === 0 && <p className="empty">Aún no tienes insignias.</p>}
              {insignias.map((i) => (
                <span key={i.idInsignia} title={i.nombre} style={{ fontSize: "2rem" }}>{i.logo}</span>
              ))}
            </div>
          </Card>
        </div>

        <div className="stack">
          <Card title="Información del estudiante">
            <div className="form-grid">
              <Input label="Nombre" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
              <Input label="Correo" type="email" value={form.correo} onChange={(e) => setForm({ ...form, correo: e.target.value })} />
            </div>
            <div className="row" style={{ marginTop: "var(--space-5)", justifyContent: "flex-end" }}>
              <Button onClick={guardarPerfil}>Guardar cambios</Button>
            </div>
          </Card>

          <Card title="Objetivo semanal">
            <div className="form-grid">
              <Input
                label="Horas de estudio esta semana"
                type="number"
                min="1"
                step="0.5"
                value={horas}
                onChange={(e) => setHoras(e.target.value)}
              />
            </div>
            <div className="row" style={{ marginTop: "var(--space-5)", justifyContent: "flex-end" }}>
              <Button onClick={guardarMeta}>Guardar objetivo</Button>
            </div>
          </Card>
          <Card title="Personaliza tu espacio">
            <SelectorDiseno puntos={perfil.totalPuntos} perfil={perfil} onElegir={elegirDiseno} />
          </Card>
        </div>
      </div>
    </>
  );
}

export default Perfil;