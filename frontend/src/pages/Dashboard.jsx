import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Card, Button, ProgressBar, Badge } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { desafios as desafiosApi, estudiantes as estudiantesApi, examenes as examenesApi, materias as materiasApi, metas as metasApi, sesiones as sesionesApi, tareas as tareasApi } from "../lib/api";
import { calcularNivel } from "../utils/nivel";
import { HOY, diasHasta, formatearFecha, minutosSesion, sumarDias, lunesDe } from "../utils/fechas";
import { VARIANTE_PRIORIDAD, mayuscula } from "../utils/etiquetas";

function Dashboard() {
  const { idEstudiante, usuario: usuarioSesion } = useAuth();
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;
    async function cargar() {
      try {
        const [perfil, materias, metas, sesiones, misDesafios] = await Promise.all([
          estudiantesApi.obtener(idEstudiante),
          materiasApi.listar(idEstudiante),
          metasApi.listar(idEstudiante),
          sesionesApi.listar(idEstudiante),
          desafiosApi.mios(idEstudiante),
        ]);

        // Tareas y exámenes cuelgan de cada materia: se piden todas en paralelo.
        const porMateria = await Promise.all(
          materias.map(async (m) => {
            const [t, e] = await Promise.all([
              tareasApi.listar(idEstudiante, m.idMateria),
              examenesApi.listar(idEstudiante, m.idMateria),
            ]);
            return {
              tareas: t.map((x) => ({ ...x, idMateria: m.idMateria })),
              examenes: e.map((x) => ({ ...x, idMateria: m.idMateria })),
            };
          })
        );

        if (!activo) return;
        setDatos({
          perfil,
          materias,
          metas,
          sesiones,
          misDesafios,
          tareas: porMateria.flatMap((x) => x.tareas),
          examenes: porMateria.flatMap((x) => x.examenes),
        });
      } catch (err) {
        if (activo) setError(err.message);
      }
    }
    cargar();
    return () => {
      activo = false;
    };
  }, [idEstudiante]);

  const calculos = useMemo(() => {
    if (!datos) return null;
    const nombreMateria = (id) => datos.materias.find((m) => m.idMateria === id)?.nombre ?? "";

    const pendientes = datos.tareas
      .filter((t) => t.estado !== "entregada")
      .sort((a, b) => a.fechaEntrega.localeCompare(b.fechaEntrega))
      .slice(0, 5);

    // fechaExamen llega como ISO completo; solo se necesita la parte de la fecha
    const proximos = datos.examenes
      .map((e) => ({ ...e, dia: e.fechaExamen.slice(0, 10) }))
      .filter((e) => e.dia >= HOY)
      .sort((a, b) => a.dia.localeCompare(b.dia));

    const lunes = lunesDe(HOY);
    const semana = Array.from({ length: 7 }, (_, i) => {
      const fecha = sumarDias(lunes, i);
      const min = datos.sesiones
        .filter((s) => s.fecha === fecha)
        .reduce((t, s) => t + minutosSesion(s), 0);
      return { fecha, letra: "LMXJVSD"[i], min };
    });
    const maxMin = Math.max(...semana.map((d) => d.min), 60);
    const horasSemana = Math.round((semana.reduce((t, d) => t + d.min, 0) / 60) * 10) / 10;
    const meta = datos.metas.find((m) => m.estado === "pendiente") ?? null;

    return { nombreMateria, pendientes, proximos, semana, maxMin, horasSemana, meta };
  }, [datos]);

  if (error) return <p className="field__message field__message--error">{error}</p>;
  if (!datos) return <p className="empty">Cargando...</p>;

  const { nombreMateria, pendientes, proximos, semana, maxMin, horasSemana, meta } = calculos;
  const usuario = datos.perfil ?? usuarioSesion;
  const { nivel, puntosEnNivel, puntosPorNivel } = calcularNivel(usuario.totalPuntos);

  return (
    <>
      <section className="dash-hero">
        <div>
          <p className="dash-hero__eyebrow">¡Qué bueno verte!</p>
          <h1>Hola, {usuario.nombre.split(" ")[0]} 👋</h1>
          <p>
            {usuario.rachaActual > 0
              ? `Llevas ${usuario.rachaActual} días seguidos estudiando. ¡No rompas la racha!`
              : "Registra una sesión de estudio hoy para empezar tu racha."}
          </p>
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
            {pendientes.length === 0 && <p className="empty">No tienes tareas pendientes.</p>}
            {pendientes.map((t) => {
              const dias = diasHasta(t.fechaEntrega);
              return (
                <div className="item" key={t.idTarea}>
                  <div>
                    <p className="item__title">{t.titulo}</p>
                    <p className="item__sub">{nombreMateria(t.idMateria)} · {formatearFecha(t.fechaEntrega)}</p>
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
            {proximos.length === 0 && <p className="empty">No tienes exámenes próximos.</p>}
            {proximos.map((e) => (
              <div className="item" key={e.idExamen}>
                <div>
                  <p className="item__title">{e.titulo}</p>
                  <p className="item__sub">{nombreMateria(e.idMateria)} · {formatearFecha(e.dia)}</p>
                </div>
                <Badge variant="primary">En {diasHasta(e.dia)} días</Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Progreso semanal" subtitle={meta ? `${horasSemana} h de ${meta.valorObjetivo} h` : `${horasSemana} h esta semana`}>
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
          {meta && (
            <div style={{ marginTop: "var(--space-5)" }}>
              <ProgressBar label={meta.descripcion} value={horasSemana} max={meta.valorObjetivo} variant="success" size="sm" />
            </div>
          )}
        </Card>

        <Card title="Mis desafíos" action={<Badge variant="warning">🏆 En curso</Badge>}>
          <div className="item-list">
            {datos.misDesafios.length === 0 && <p className="empty">Aún no te has unido a ningún desafío.</p>}
            {datos.misDesafios.map((d) => (
              <div className="item" key={d.idDesafio}>
                <div>
                  <p className="item__title">{d.nombre}</p>
                  <p className="item__sub">Hasta el {formatearFecha(d.fechaFin)}</p>
                </div>
                <Badge variant="warning" size="sm">+{d.puntosRecompensa} pts</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}

export default Dashboard;