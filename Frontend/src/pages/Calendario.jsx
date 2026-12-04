import { useState } from "react";
import PageHeader from "../components/layout/PageHeader";
import { Card, Button } from "../components/ui";
import { tareas, examenes, sesionesEstudio } from "../datos_en_duro";
import { HOY, aFecha, aTexto, sumarDias, lunesDe, formatearFecha } from "../utils/fechas";
import { materiaPorId } from "../utils/datos";
import { cx } from "../utils/cx";

const DIAS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const TIPOS = {
  tarea: { etiqueta: "Tarea asignada", color: "var(--evento-tarea)" },
  entrega: { etiqueta: "Entrega", color: "var(--evento-entrega)" },
  examen: { etiqueta: "Examen", color: "var(--evento-examen)" },
  sesion: { etiqueta: "Sesión de estudio", color: "var(--evento-sesion)" },
};

function eventosDe(fecha) {
  return [
    ...tareas.filter((t) => t.fechaAsignada === fecha).map((t) => ({ tipo: "tarea", texto: t.titulo })),
    ...tareas.filter((t) => t.fechaEntrega === fecha).map((t) => ({ tipo: "entrega", texto: `Entrega: ${t.titulo}` })),
    ...examenes.filter((e) => e.fechaExamen === fecha).map((e) => ({ tipo: "examen", texto: e.titulo })),
    ...sesionesEstudio
      .filter((s) => s.fecha === fecha)
      .map((s) => ({ tipo: "sesion", texto: `${s.horaInicio} ${materiaPorId(s.idMateria).nombre}` })),
  ];
}

function celdasMes(ancla) {
  const d = aFecha(ancla);
  const primero = new Date(d.getFullYear(), d.getMonth(), 1);
  const inicio = sumarDias(aTexto(primero), -((primero.getDay() + 6) % 7));
  return Array.from({ length: 42 }, (_, i) => sumarDias(inicio, i));
}

function Calendario() {
  const [vista, setVista] = useState("mes");
  const [ancla, setAncla] = useState(HOY);

  const dias =
    vista === "mes"
      ? celdasMes(ancla)
      : Array.from({ length: 7 }, (_, i) => sumarDias(lunesDe(ancla), i));
  const mesActual = aFecha(ancla).getMonth();
  const titulo =
    vista === "mes"
      ? aFecha(ancla).toLocaleDateString("es-HN", { month: "long", year: "numeric" })
      : `${formatearFecha(dias[0])} – ${formatearFecha(dias[6])}`;

  const mover = (dir) => {
    if (vista === "mes") {
      const d = aFecha(ancla);
      d.setMonth(d.getMonth() + dir, 1);
      setAncla(aTexto(d));
    } else {
      setAncla(sumarDias(ancla, 7 * dir));
    }
  };

  return (
    <>
      <PageHeader titulo="Calendario y exámenes" descripcion="Entregas, exámenes y sesiones en un solo lugar." />

      <Card>
        <div className="cal-bar">
          <div className="cal-nav">
            <Button size="sm" variant="secondary" onClick={() => mover(-1)} aria-label="Anterior">‹</Button>
            <h3 className="cal-title">{titulo}</h3>
            <Button size="sm" variant="secondary" onClick={() => mover(1)} aria-label="Siguiente">›</Button>
            <Button size="sm" variant="ghost" onClick={() => setAncla(HOY)}>Hoy</Button>
          </div>
          <div className="seg">
            <button className={vista === "mes" ? "activo" : ""} onClick={() => setVista("mes")}>Mes</button>
            <button className={vista === "semana" ? "activo" : ""} onClick={() => setVista("semana")}>Semana</button>
          </div>
        </div>

        <div className="cal-legend">
          {Object.values(TIPOS).map((t) => (
            <span key={t.etiqueta}><span className="dot-color" style={{ "--c": t.color }} />{t.etiqueta}</span>
          ))}
        </div>

        <div className={`cal-grid cal-grid--${vista}`}>
          {vista === "mes" && DIAS.map((d) => <div key={d} className="cal-head">{d}</div>)}
          {dias.map((f, i) => {
            const eventos = eventosDe(f);
            const limite = vista === "mes" ? 3 : eventos.length;
            return (
              <div
                key={f}
                className={cx("cal-day", vista === "mes" && aFecha(f).getMonth() !== mesActual && "cal-day--fuera", f === HOY && "cal-day--hoy")}
              >
                <span className="cal-day__num">{vista === "semana" && `${DIAS[i]} `}{aFecha(f).getDate()}</span>
                <div className="cal-day__events">
                  {eventos.slice(0, limite).map((ev, k) => (
                    <span key={k} className="cal-chip" style={{ "--c": TIPOS[ev.tipo].color }} title={ev.texto}>{ev.texto}</span>
                  ))}
                  {eventos.length > limite && <span className="cal-more">+{eventos.length - limite} más</span>}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </>
  );
}

export default Calendario;