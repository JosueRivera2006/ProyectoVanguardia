import { Link } from "react-router-dom";
import PageHeader from "../components/layout/PageHeader";
import { Card, Button, ProgressBar, Badge } from "../components/ui";
import { estudiantes, tareas, examenes, sesionesEstudio, desafios, desafiosEstudiante, metas } from "../datos_en_duro";
import { calcularNivel } from "../utils/nivel";
import { HOY, diasHasta, formatearFecha, minutosSesion, sumarDias, lunesDe } from "../utils/fechas";
import { materiaPorId } from "../utils/datos";
import { VARIANTE_PRIORIDAD, mayuscula } from "../utils/etiquetas";

function Dashboard() {
  const usuario = estudiantes.find((e) => e.idEstudiante === 1);
  const { nivel, puntosEnNivel, puntosPorNivel } = calcularNivel(usuario.totalPuntos);

  const pendientes = tareas
    .filter((t) => t.estado !== "completada")
    .sort((a, b) => a.fechaEntrega.localeCompare(b.fechaEntrega))
    .slice(0, 5);

  const proximos = examenes
    .filter((e) => e.fechaExamen >= HOY)
    .sort((a, b) => a.fechaExamen.localeCompare(b.fechaExamen));

  const lunes = lunesDe(HOY);
  const semana = Array.from({ length: 7 }, (_, i) => {
    const fecha = sumarDias(lunes, i);
    const min = sesionesEstudio
      .filter((s) => s.fecha === fecha)
      .reduce((t, s) => t + minutosSesion(s), 0);
    return { fecha, letra: "LMXJVSD"[i], min };
  });
  const maxMin = Math.max(...semana.map((d) => d.min), 60);
  const horasSemana = Math.round((semana.reduce((t, d) => t + d.min, 0) / 60) * 10) / 10;
  const meta = metas.find((m) => m.idEstudiante === 1);

  const activos = desafios
    .filter((d) => d.fechaFin >= HOY)
    .map((d) => ({
      ...d,
      progreso: desafiosEstudiante.find((x) => x.idDesafio === d.idDesafio && x.idEstudiante === 1)?.progresoActual ?? 0,
    }));

  return (
    <>
      <section className="dash-hero">
        <div>
          <p className="dash-hero__eyebrow">¡Qué bueno verte!</p>
          <h1>Hola, {usuario.nombre.split(" ")[0]} 👋</h1>
          <p>Llevas {usuario.rachaActual} días seguidos estudiando. ¡No rompas la racha!</p>
          <div className="dash-hero__actions">
            <Link to="/pomodoro"><Button variant="secondary" icon="▶">Registrar sesión</Button></Link>
            <Link to="/tareas"><Button variant="secondary" icon="＋">Agregar tarea</Button></Link>
          </div>
        </div>

        <div className="dash-hero__panel">
          <div className="hero-stats">
            <div className="hero-stat"><strong>Nv. {nivel}</strong><span>Nivel</span></div>
            <div className="hero-stat"><strong>{usuario.totalPuntos}</strong><span>Puntos</span></div>
            <div className="hero-stat"><strong>🔥 {usuario.rachaActual}</strong><span>Racha</span></div>
          </div>
          <ProgressBar value={puntosEnNivel} max={puntosPorNivel} variant="reward" />
          <p className="dash-hero__hint">{puntosPorNivel - puntosEnNivel} puntos para el nivel {nivel + 1}</p>
        </div>
      </section>

      <div className="grid-2">
        <Card title="Tareas pendientes" subtitle="Las más cercanas a vencer" action={<Link to="/tareas"><Button size="sm" variant="ghost">Ver todas</Button></Link>}>
          <div className="item-list">
            {pendientes.map((t) => {
              const dias = diasHasta(t.fechaEntrega);
              return (
                <div className="item" key={t.idTarea}>
                  <div>
                    <p className="item__title">{t.titulo}</p>
                    <p className="item__sub">{materiaPorId(t.idMateria).nombre} · {formatearFecha(t.fechaEntrega)}</p>
                  </div>
                  <Badge variant={dias <= 2 ? "danger" : VARIANTE_PRIORIDAD[t.prioridad]} dot>
                    {dias <= 0 ? "Hoy" : dias <= 2 ? `${dias} d` : mayuscula(t.prioridad)}
                  </Badge>
                </div>
              );
            })}
          </div>
        </Card>

        <Card title="Próximos exámenes" action={<Link to="/calendario"><Button size="sm" variant="ghost">Calendario</Button></Link>}>
          <div className="item-list">
            {proximos.map((e) => (
              <div className="item" key={e.idExamen}>
                <div>
                  <p className="item__title">{e.titulo}</p>
                  <p className="item__sub">{materiaPorId(e.idMateria).nombre} · {formatearFecha(e.fechaExamen)}</p>
                </div>
                <Badge variant="primary">En {diasHasta(e.fechaExamen)} días</Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Progreso semanal" subtitle={`${horasSemana} h de ${meta.valorObjetivo} h`}>
          <div className="week">
            {semana.map((d) => (
              <div className="week__col" key={d.fecha}>
                <div className="week__track">
                  <div
                    className={`week__bar ${d.fecha === HOY ? "week__bar--hoy" : ""} ${d.min === 0 ? "week__bar--vacio" : ""}`}
                    style={{ height: `${(d.min / maxMin) * 100}%` }}
                    title={`${d.min} min`}
                  />
                </div>
                <span className="week__label">{d.letra}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: "var(--space-5)" }}>
            <ProgressBar label={meta.descripcion} value={horasSemana} max={meta.valorObjetivo} variant="success" size="sm" />
          </div>
        </Card>

        <Card title="Desafíos semanales" action={<Badge variant="warning">🏆 En curso</Badge>}>
          <div className="item-list">
            {activos.map((d) => (
              <div className="item" key={d.idDesafio} style={{ display: "grid" }}>
                <div className="row row--between">
                  <p className="item__title">{d.nombre}</p>
                  <Badge variant="warning" size="sm">+{d.puntosRecompensa} pts</Badge>
                </div>
                <ProgressBar value={d.progreso} max={d.valorObjetivo} size="sm" showValue />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}

export default Dashboard;