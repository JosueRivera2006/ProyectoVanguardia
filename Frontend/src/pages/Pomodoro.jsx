import { useEffect, useState } from "react";
import PageHeader from "../components/layout/PageHeader";
import { Card, Button, Select, Badge } from "../components/ui";
import { materias, sesionesEstudio, configuracionPomodoro as cfg } from "../datos_en_duro";
import { HOY, minutosSesion } from "../utils/fechas";
import { materiaPorId } from "../utils/datos";

const DURACION = { estudio: cfg.duracionEstudio * 60, corto: cfg.duracionDescanso * 60, largo: cfg.duracionDescansoLargo * 60 };
const NOMBRE = { estudio: "Concentración", corto: "Descanso corto", largo: "Descanso largo" };
const R = 120;
const C = 2 * Math.PI * R;
const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

function Pomodoro() {
  const [modo, setModo] = useState("estudio");
  const [segundos, setSegundos] = useState(DURACION.estudio);
  const [corriendo, setCorriendo] = useState(false);
  const [idMateria, setIdMateria] = useState(String(materias[0].idMateria));
  const [registro, setRegistro] = useState([]);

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
      const hora = new Date().toLocaleTimeString("es-HN", { hour: "2-digit", minute: "2-digit" });
      const nuevas = [{ id: Date.now(), materia: materiaPorId(Number(idMateria)).nombre, min: cfg.duracionEstudio, hora }, ...registro];
      setRegistro(nuevas);
      cambiarModo(nuevas.length % cfg.ciclosParaDescansoLargo === 0 ? "largo" : "corto");
    } else {
      cambiarModo("estudio");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [segundos, corriendo]);

  const sesionesDeHoy = sesionesEstudio
    .filter((s) => s.fecha === HOY)
    .map((s) => ({ id: `d${s.idSesion}`, materia: materiaPorId(s.idMateria).nombre, min: minutosSesion(s), hora: s.horaInicio }));
  const hoy = [...registro, ...sesionesDeHoy];
  const gradiente = modo === "estudio" ? "gradFoco" : "gradDescanso";

  return (
    <>
      <PageHeader titulo="Temporizador de estudio" descripcion="Concéntrate con el método Pomodoro." />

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
              <Button size="lg" onClick={() => setCorriendo(!corriendo)}>{corriendo ? "⏸ Pausar" : "▶ Iniciar"}</Button>
              <Button size="lg" variant="secondary" onClick={() => cambiarModo(modo)}>↺ Reiniciar</Button>
            </div>

            <div className="cycles" aria-label="Ciclos completados">
              {Array.from({ length: cfg.ciclosParaDescansoLargo }, (_, i) => (
                <span key={i} className={i < registro.length % cfg.ciclosParaDescansoLargo ? "on" : ""} />
              ))}
            </div>
          </div>
        </Card>

        <Card title="Sesiones de hoy" action={<Badge variant="primary">{hoy.length} sesiones</Badge>}>
          <div className="item-list">
            {hoy.map((s) => (
              <div className="item" key={s.id}>
                <div>
                  <p className="item__title">{s.materia}</p>
                  <p className="item__sub">{s.hora} · {s.min} min</p>
                </div>
                <Badge variant="success" size="sm">✓</Badge>
              </div>
            ))}
            {hoy.length === 0 && <p className="empty">Aún no hay sesiones hoy.</p>}
          </div>
        </Card>
      </div>
    </>
  );
}

export default Pomodoro;