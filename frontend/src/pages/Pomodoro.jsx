import { useCallback, useEffect, useState } from "react";
import PageHeader from "../components/layout/PageHeader";
import { Card, Button, Select, Badge, Input } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { materias as materiasApi, metas as metasApi, sesiones as sesionesApi } from "../lib/api";
import { HOY, minutosSesion } from "../utils/fechas";

const cfg = {
  duracionEstudio: 25,
  duracionDescanso: 5,
  duracionDescansoLargo: 15,
  ciclosParaDescansoLargo: 4,
};

const DURACION = { estudio: cfg.duracionEstudio * 60, corto: cfg.duracionDescanso * 60, largo: cfg.duracionDescansoLargo * 60 };
const NOMBRE = { estudio: "Concentración", corto: "Descanso corto", largo: "Descanso largo" };
const R = 120;
const C = 2 * Math.PI * R;
const pad = (n) => String(n).padStart(2, "0");
const mmss = (s) => `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
const hhmm = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const aFechaTexto = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

function Pomodoro() {
  const { idEstudiante, refrescarUsuario } = useAuth();
  const [materias, setMaterias] = useState([]);
  const [sesiones, setSesiones] = useState([]);
  const [idMateria, setIdMateria] = useState("");
  const [error, setError] = useState("");
  const [premio, setPremio] = useState(null);
  const [metas, setMetas] = useState([]);


  const [modo, setModo] = useState("estudio");
  const [segundos, setSegundos] = useState(DURACION.estudio);
  const [corriendo, setCorriendo] = useState(false);
  const [ciclos, setCiclos] = useState(0);

  const [manual, setManual] = useState({ fecha: HOY, horaInicio: "", horaFin: "", descripcion: "" });

  const cargarSesiones = useCallback(async () => {
    setSesiones(await sesionesApi.listar(idEstudiante));
  }, [idEstudiante]);

  useEffect(() => {
    async function inicial() {
      try {
        const mats = await materiasApi.listar(idEstudiante);
        setMaterias(mats);
        setIdMateria(mats[0] ? String(mats[0].idMateria) : "");
        await cargarSesiones();
        setMetas(await metasApi.listar(idEstudiante));
      } catch (err) {
        setError(err.message);
      }
    }
    inicial();
  }, [idEstudiante, cargarSesiones]);

  // Envía la sesión al backend: suma puntos, racha y avance de metas.
  async function registrar({ fecha, horaInicio, horaFin, descripcion = null }) {
    if (!idMateria) return setError("Primero crea una materia para registrar sesiones");
    setError("");
    try {
      const meta = metas.find((m) => m.estado === "pendiente" && fecha >= m.fechaInicio && fecha <= m.fechaFinalizacion);
      const r = await sesionesApi.registrar(idEstudiante, {
        idMateria: Number(idMateria),
        fecha,
        horaInicio,
        horaFin,
        descripcion,
        idMeta: meta?.idMeta ?? null,
      });
      setPremio(r.recompensa); // { puntos, totalPuntos, insigniasNuevas }
      await cargarSesiones();
      setMetas(await metasApi.listar(idEstudiante));
      await refrescarUsuario(); // actualiza puntos/nivel en Navbar y barra lateral
      return true;
    } catch (err) {
      setError(err.message); // p. ej. "horaFin debe ser posterior a horaInicio"
      return false;
    }
  }

  const cambiarModo = (m) => {
    setModo(m);
    setSegundos(DURACION[m]);
    setCorriendo(false);
  };

  useEffect(() => {
    if (!corriendo) return;
    const id = setInterval(() => setSegundos((s) => s - 1), 1000);
    return () => clearInterval(id);
  }, [corriendo]);

  // Al llegar a 0: registra la sesión (si era concentración) y pasa al siguiente modo
  useEffect(() => {
    if (!corriendo || segundos > 0) return;
    if (modo === "estudio") {
      const fin = new Date();
      const inicio = new Date(fin.getTime() - cfg.duracionEstudio * 60000);
      const mismoDia = aFechaTexto(inicio) === aFechaTexto(fin);
      registrar({
        fecha: aFechaTexto(fin),
        horaInicio: mismoDia ? hhmm(inicio) : "00:00",
        horaFin: hhmm(fin),
      });
      const nuevos = ciclos + 1;
      setCiclos(nuevos);
      cambiarModo(nuevos % cfg.ciclosParaDescansoLargo === 0 ? "largo" : "corto");
    } else {
      cambiarModo("estudio");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [segundos, corriendo]);

  async function enviarManual(e) {
    e.preventDefault();
    const ok = await registrar(manual);
    if (ok) setManual((m) => ({ ...m, horaInicio: "", horaFin: "", descripcion: "" }));
  }

  const nombreMateria = (id) => materias.find((m) => m.idMateria === id)?.nombre ?? "";
  const hoy = sesiones.filter((s) => s.fecha === HOY);
  const gradiente = modo === "estudio" ? "gradFoco" : "gradDescanso";

  return (
    <>
      <PageHeader titulo="Temporizador de estudio" descripcion="Concéntrate con el método Pomodoro." />

      {error && <p className="field__message field__message--error">{error}</p>}
      {premio && (
        <p className="item__sub">
          🎉 ¡Sesión registrada! +{premio.puntos} pts
          {premio.insigniasNuevas.length > 0 && ` · Nueva insignia: ${premio.insigniasNuevas.map((i) => `${i.logo} ${i.nombre}`).join(", ")}`}
        </p>
      )}
      {materias.length === 0 && <p className="empty">Crea una materia en "Mis materias" para poder registrar sesiones.</p>}

      <div className="pomo">
        <Card>
          <div className="pomo__main">
            <div className="seg">
              {Object.keys(NOMBRE).map((m) => (
                <button key={m} className={modo === m ? "activo" : ""} onClick={() => cambiarModo(m)}>{NOMBRE[m]}</button>
              ))}
            </div>

            <div className="timer">
              <svg viewBox="0 0 280 280">
                <defs>
                  <linearGradient id="gradFoco" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#7c3aed" />
                    <stop offset="100%" stopColor="#3b82f6" />
                  </linearGradient>
                  <linearGradient id="gradDescanso" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#3b82f6" />
                  </linearGradient>
                </defs>
                <circle className="timer__bg" cx="140" cy="140" r={R} />
                <circle
                  className="timer__fg"
                  cx="140" cy="140" r={R}
                  stroke={`url(#${gradiente})`}
                  strokeDasharray={C}
                  strokeDashoffset={C * (1 - segundos / DURACION[modo])}
                />
              </svg>
              <div className="timer__center">
                <span className="timer__time">{mmss(segundos)}</span>
                <span className="timer__mode">{NOMBRE[modo]}</span>
              </div>
            </div>

            <div style={{ width: "100%", maxWidth: 320 }}>
              <Select
                label="Materia"
                options={materias.map((m) => ({ value: m.idMateria, label: m.nombre }))}
                value={idMateria}
                onChange={(e) => setIdMateria(e.target.value)}
              />
            </div>

            <div className="timer__controls">
              <Button size="lg" onClick={() => setCorriendo(!corriendo)} disabled={!idMateria}>{corriendo ? "⏸ Pausar" : "▶ Iniciar"}</Button>
              <Button size="lg" variant="secondary" onClick={() => cambiarModo(modo)}>↺ Reiniciar</Button>
            </div>

            <div className="cycles" aria-label="Ciclos completados">
              {Array.from({ length: cfg.ciclosParaDescansoLargo }, (_, i) => (
                <span key={i} className={i < ciclos % cfg.ciclosParaDescansoLargo ? "on" : ""} />
              ))}
            </div>
          </div>
        </Card>

        <Card title="Sesiones de hoy" action={<Badge variant="primary">{hoy.length} sesiones</Badge>}>
          <div className="item-list">
            {hoy.map((s) => (
              <div className="item" key={s.idSesion}>
                <div>
                  <p className="item__title">{nombreMateria(s.idMateria)}</p>
                  <p className="item__sub">{s.horaInicio.slice(0, 5)} · {minutosSesion(s)} min</p>
                </div>
                <Badge variant="success" size="sm">+{s.puntosObtenidos} pts</Badge>
              </div>
            ))}
            {hoy.length === 0 && <p className="empty">Aún no hay sesiones hoy.</p>}
          </div>
        </Card>
      </div>

      <div style={{ marginTop: "var(--space-5)" }}>
        <Card title="Registrar sesión manual" subtitle="Para sesiones que estudiaste sin el temporizador">
          <form onSubmit={enviarManual}>
            <div className="form-grid">
              <Input label="Fecha" type="date" max={HOY} required value={manual.fecha} onChange={(e) => setManual({ ...manual, fecha: e.target.value })} />
              <Input label="Hora de inicio" type="time" required value={manual.horaInicio} onChange={(e) => setManual({ ...manual, horaInicio: e.target.value })} />
              <Input label="Hora de fin" type="time" required value={manual.horaFin} onChange={(e) => setManual({ ...manual, horaFin: e.target.value })} />
              <Input label="Descripción (opcional)" value={manual.descripcion} onChange={(e) => setManual({ ...manual, descripcion: e.target.value })} />
            </div>
            <div className="row" style={{ marginTop: "var(--space-5)", justifyContent: "flex-end" }}>
              <Button type="submit" disabled={!idMateria}>Registrar sesión</Button>
            </div>
          </form>
        </Card>
      </div>
    </>
  );
}

export default Pomodoro;