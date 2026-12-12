
import { useEffect, useState } from "react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, LineChart, Line, Legend,
} from "recharts";
import PageHeader from "../components/layout/PageHeader";
import { Card, ProgressBar } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { estudiantes as estudiantesApi, metas as metasApi, sesiones as sesionesApi, tareas as tareasApi } from "../lib/api";
import { colorMateria } from "../utils/color";
import { HOY, formatearFecha, lunesDe, minutosSesion, sumarDias } from "../utils/fechas";

const MORADO = "#7c3aed";
const AZUL = "#3b82f6";
const VERDE = "#10b981";
const NARANJA = "#f59e0b";
const ROJO = "#ef4444";
const GRIS = "#94a3b8";

const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid #e2e8f0",
  boxShadow: "0 4px 12px rgba(15,23,42,.08)",
};

const coloresTareas = [VERDE, "#cbd5e1"];
const diasNombre = ["Lun", "Mar", "Miér", "Juev", "Vier", "Sáb", "Dom"];

function Grafico({ children, height = 260 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      {children}
    </ResponsiveContainer>
  );
}

function MetricCard({ label, value, detail, icon, color = MORADO }) {
  return (
    <Card className="stat-card">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <span className="stat-card__label">{label}</span>
        <span style={{
          display: "grid",
          placeItems: "center",
          width: 38,
          height: 38,
          borderRadius: 12,
          background: `${color}18`,
          color,
          fontSize: 19,
          flexShrink: 0,
        }}>
          {icon}
        </span>
      </div>
      <span className="stat-card__value">{value}</span>
      {detail && (
        <span style={{ color: "#64748b", fontSize: 12, marginTop: 5 }}>
          {detail}
        </span>
      )}
    </Card>
  );
}

function Insight({ icon, title, description, color = MORADO }) {
  return (
    <div style={{
      display: "flex",
      gap: 12,
      alignItems: "flex-start",
      padding: 14,
      borderRadius: 12,
      background: `${color}0d`,
      border: `1px solid ${color}25`,
    }}>
      <span style={{ fontSize: 22 }}>{icon}</span>
      <div>
        <strong style={{ display: "block", fontSize: 14, marginBottom: 4 }}>{title}</strong>
        <span style={{ color: "#64748b", fontSize: 13, lineHeight: 1.5 }}>{description}</span>
      </div>
    </div>
  );
}

function fechaLocal(fecha) {
  const [anio, mes, dia] = fecha.split("-").map(Number);
  return new Date(anio, mes - 1, dia);
}

function Estadisticas() {
  const { idEstudiante } = useAuth();
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;

    async function cargar() {
      try {
        setError("");

        const [resumen, sesiones, metas, racha] = await Promise.all([
          estudiantesApi.estadisticas(idEstudiante),
          sesionesApi.listar(idEstudiante),
          metasApi.listar(idEstudiante),
          estudiantesApi.racha(idEstudiante),
        ]);

        const tareasPorMateria = await Promise.all(
          resumen.porMateria.map(async (m) => {
            const tareas = await tareasApi.listar(idEstudiante, m.idMateria);

            return {
              name: m.codigo,
              nombre: m.nombre,
              idMateria: m.idMateria,
              completadas: tareas.filter((t) => t.estado === "entregada").length,
              pendientes: tareas.filter((t) => t.estado !== "entregada").length,
              total: tareas.length,
              porcentaje: tareas.length
                ? Math.round((tareas.filter((t) => t.estado === "entregada").length / tareas.length) * 100)
                : 0,
              horas: m.horas,
            };
          })
        );

        if (activo) {
          setDatos({
            resumen,
            sesiones,
            metas,
            racha,
            tareasPorMateria,
          });
        }
      } catch (err) {
        if (activo) setError(err.message || "No se pudieron cargar las estadísticas.");
      }
    }

    if (idEstudiante) cargar();

    return () => {
      activo = false;
    };
  }, [idEstudiante]);

  if (error) {
    return <p className="field__message field__message--error">{error}</p>;
  }

  if (!datos) {
    return <p className="empty">Cargando estadísticas...</p>;
  }

  const { resumen, sesiones, metas, racha, tareasPorMateria } = datos;

  // 1. ESTADÍSTICAS GENERALES

  const totalMinutos = sesiones.reduce((total, s) => total + minutosSesion(s), 0);
  const promedioSesion = sesiones.length
    ? Math.round(totalMinutos / sesiones.length)
    : 0;

  const diasEstudiados = new Set(sesiones.map((s) => s.fecha)).size;

  const promedioDiario = diasEstudiados
    ? Math.round(totalMinutos / diasEstudiados)
    : 0;

  const totalTareas = tareasPorMateria.reduce((t, m) => t + m.total, 0);
  const entregadas = tareasPorMateria.reduce((t, m) => t + m.completadas, 0);
  const pendientes = tareasPorMateria.reduce((t, m) => t + m.pendientes, 0);

  const porcentajeTareas = totalTareas
    ? Math.round((entregadas / totalTareas) * 100)
    : 0;

  // 2. COMPARACIÓN DE LOS ÚLTIMOS 7 DÍAS

  const ultimos7 = sumarDias(HOY, -6);
  const anteriores7 = sumarDias(HOY, -13);

  const minutosUltimos7 = sesiones
    .filter((s) => s.fecha >= ultimos7 && s.fecha <= HOY)
    .reduce((t, s) => t + minutosSesion(s), 0);

  const minutosAnteriores7 = sesiones
    .filter((s) => s.fecha >= anteriores7 && s.fecha < ultimos7)
    .reduce((t, s) => t + minutosSesion(s), 0);

  const diferenciaSemanal = minutosAnteriores7
    ? Math.round(((minutosUltimos7 - minutosAnteriores7) / minutosAnteriores7) * 100)
    : null;

  const diasActivos7 = new Set(
    sesiones
      .filter((s) => s.fecha >= ultimos7 && s.fecha <= HOY)
      .map((s) => s.fecha)
  ).size;

  // 3. HORAS POR SEMANA: ÚLTIMAS 6 SEMANAS

  const lunesActual = lunesDe(HOY);

  const horasPorSemana = Array.from({ length: 6 }, (_, i) => {
    const inicio = sumarDias(lunesActual, -7 * (5 - i));
    const fin = sumarDias(inicio, 6);

    const minutos = sesiones
      .filter((s) => s.fecha >= inicio && s.fecha <= fin)
      .reduce((t, s) => t + minutosSesion(s), 0);

    return {
      semana: formatearFecha(inicio),
      horas: Math.round((minutos / 60) * 10) / 10,
    };
  });

  // 4. EVOLUCIÓN DIARIA: ÚLTIMOS 14 DÍAS

  const evolucionDiaria = Array.from({ length: 14 }, (_, i) => {
    const fecha = sumarDias(HOY, i - 13);

    const minutos = sesiones
      .filter((s) => s.fecha === fecha)
      .reduce((t, s) => t + minutosSesion(s), 0);

    return {
      fecha,
      dia: formatearFecha(fecha),
      minutos,
      horas: Math.round((minutos / 60) * 10) / 10,
    };
  });

  // 5. DISTRIBUCIÓN DEL ESTUDIO POR DÍA DE LA SEMANA

  const minutosPorDia = Array(7).fill(0);

  sesiones.forEach((s) => {
    const dia = fechaLocal(s.fecha).getDay();
    const indice = (dia + 6) % 7;
    minutosPorDia[indice] += minutosSesion(s);
  });

  const estudioPorDia = diasNombre.map((dia, i) => ({
    dia,
    minutos: minutosPorDia[i],
    horas: Math.round((minutosPorDia[i] / 60) * 10) / 10,
  }));

  const diaMasActivo = [...estudioPorDia].sort((a, b) => b.minutos - a.minutos)[0];
  const diaMenosActivo = [...estudioPorDia].sort((a, b) => a.minutos - b.minutos)[0];

  // 6. TIEMPO POR MATERIA

  const tiempoPorMateria = resumen.porMateria
    .filter((m) => m.horas > 0)
    .map((m) => ({
      name: m.nombre,
      horas: m.horas,
      color: colorMateria(m.idMateria),
    }))
    .sort((a, b) => b.horas - a.horas);

  const materiaMasEstudiada = tiempoPorMateria[0] || null;
  const materiaMenosEstudiada = tiempoPorMateria.length
    ? tiempoPorMateria[tiempoPorMateria.length - 1]
    : null;

  // 7. DISTRIBUCIÓN DE DURACIÓN DE SESIONES

  const duracionSesiones = [
    { rango: "Menos de 25 min", cantidad: 0 },
    { rango: "25–49 min", cantidad: 0 },
    { rango: "50–89 min", cantidad: 0 },
    { rango: "90 min o más", cantidad: 0 },
  ];

  sesiones.forEach((s) => {
    const minutos = minutosSesion(s);

    if (minutos < 25) duracionSesiones[0].cantidad++;
    else if (minutos < 50) duracionSesiones[1].cantidad++;
    else if (minutos < 90) duracionSesiones[2].cantidad++;
    else duracionSesiones[3].cantidad++;
  });

  // 8. TAREAS Y MATERIAS

  const tareasGrafico = tareasPorMateria.filter((m) => m.total > 0);

  const materiaConMasPendientes = [...tareasPorMateria]
    .filter((m) => m.total > 0)
    .sort((a, b) => b.pendientes - a.pendientes)[0];

  const materiaConMejorCumplimiento = [...tareasPorMateria]
    .filter((m) => m.total > 0)
    .sort((a, b) => b.porcentaje - a.porcentaje)[0];

  const distribucionTareas = [
    { name: "Entregadas", value: entregadas },
    { name: "Pendientes", value: pendientes },
  ];

  // 9. OBJETIVOS

  const metasCompletadas = metas.filter(
    (m) => m.valorActual >= m.valorObjetivo
  ).length;

  const progresoMetas = metas.length
    ? Math.round(
        metas.reduce((total, m) => {
          const porcentaje = m.valorObjetivo > 0
            ? Math.min((m.valorActual / m.valorObjetivo) * 100, 100)
            : 0;

          return total + porcentaje;
        }, 0) / metas.length
      )
    : 0;

  // 10. RECOMENDACIONES DINÁMICAS

  const recomendaciones = [];

  if (diasActivos7 < 3) {
    recomendaciones.push({
      icon: "📅",
      title: "Trabaja en tu constancia",
      description: `Has estudiado ${diasActivos7} de los últimos 7 días. Intenta establecer horarios de estudio durante más días de la semana.`,
      color: NARANJA,
    });
  } else {
    recomendaciones.push({
      icon: "🔥",
      title: "Buen hábito de estudio",
      description: `Has registrado actividad en ${diasActivos7} de los últimos 7 días. Mantener esta regularidad puede ayudarte a avanzar.`,
      color: VERDE,
    });
  }

  if (materiaMenosEstudiada && tiempoPorMateria.length > 1) {
    recomendaciones.push({
      icon: "📚",
      title: "Revisa la distribución de tu tiempo",
      description: `${materiaMenosEstudiada.name} es la materia a la que menos horas has dedicado. Comprueba si necesita más atención.`,
      color: AZUL,
    });
  }

  if (materiaConMasPendientes && materiaConMasPendientes.pendientes > 0) {
    recomendaciones.push({
      icon: "📝",
      title: "Prioriza tus tareas pendientes",
      description: `${materiaConMasPendientes.nombre} tiene ${materiaConMasPendientes.pendientes} tareas sin entregar. Considera organizar tiempo para avanzar en ellas.`,
      color: ROJO,
    });
  }

  if (diferenciaSemanal !== null) {
    recomendaciones.push({
      icon: diferenciaSemanal >= 0 ? "📈" : "📉",
      title: diferenciaSemanal >= 0 ? "Tu actividad está aumentando" : "Tu actividad ha disminuido",
      description: diferenciaSemanal === 0
        ? "Registraste el mismo tiempo de estudio que en los 7 días anteriores."
        : `Tu tiempo de estudio ${diferenciaSemanal >= 0 ? "aumentó" : "disminuyó"} un ${Math.abs(diferenciaSemanal)}% respecto a los 7 días anteriores.`,
      color: diferenciaSemanal >= 0 ? VERDE : NARANJA,
    });
  }

  return (
    <>
      <PageHeader
        titulo="Estadísticas"
        descripcion="Analiza tus hábitos, mide tu rendimiento y descubre cómo mejorar tu estudio."
      />

      <div className="stack">

        {/* RESUMEN PRINCIPAL */}
        <div>
          <h3 style={{ margin: "0 0 12px" }}>Tu rendimiento general</h3>

          <div className="stat-cards">
            <MetricCard
              label="Horas de estudio"
              value={`${resumen.totalHoras} h`}
              detail={`${resumen.totalSesiones} sesiones registradas`}
              icon="⏱️"
              color={MORADO}
            />
            <MetricCard
              label="Duración promedio"
              value={`${promedioSesion} min`}
              detail="Por sesión de estudio"
              icon="⌛"
              color={AZUL}
            />
            <MetricCard
              label="Días estudiados"
              value={diasEstudiados}
              detail={`${promedioDiario} minutos por día activo`}
              icon="📅"
              color={VERDE}
            />
            <MetricCard
              label="Tareas entregadas"
              value={`${entregadas}/${totalTareas}`}
              detail={`${porcentajeTareas}% de cumplimiento`}
              icon="✅"
              color={NARANJA}
            />
            <MetricCard
              label="Racha actual"
              value={`🔥 ${racha.rachaActual}`}
              detail={`Tu récord es de ${racha.rachaMax} días`}
              icon="🏆"
              color={ROJO}
            />
            <MetricCard
              label="Metas completadas"
              value={`${metasCompletadas}/${metas.length}`}
              detail={`${progresoMetas}% de progreso promedio`}
              icon="🎯"
              color={MORADO}
            />
          </div>
        </div>

        {/* COMPARACIÓN SEMANAL */}
        <Card title="Tu actividad reciente" subtitle="Comparación de los últimos 7 días con los 7 días anteriores">
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
            gap: 16,
          }}>
            <div style={{ padding: 16, borderRadius: 12, background: "#f5f3ff" }}>
              <span style={{ color: "#64748b", fontSize: 13 }}>Últimos 7 días</span>
              <h2 style={{ margin: "8px 0", color: MORADO }}>
                {(minutosUltimos7 / 60).toFixed(1)} h
              </h2>
              <span style={{ fontSize: 13, color: "#64748b" }}>
                {diasActivos7} días con actividad
              </span>
            </div>

            <div style={{ padding: 16, borderRadius: 12, background: "#eff6ff" }}>
              <span style={{ color: "#64748b", fontSize: 13 }}>7 días anteriores</span>
              <h2 style={{ margin: "8px 0", color: AZUL }}>
                {(minutosAnteriores7 / 60).toFixed(1)} h
              </h2>
              <span style={{ fontSize: 13, color: "#64748b" }}>
                Tiempo de estudio registrado
              </span>
            </div>

            <div style={{ padding: 16, borderRadius: 12, background: "#ecfdf5" }}>
              <span style={{ color: "#64748b", fontSize: 13 }}>Variación</span>
              <h2 style={{
                margin: "8px 0",
                color: diferenciaSemanal === null
                  ? "#64748b"
                  : diferenciaSemanal >= 0 ? VERDE : ROJO,
              }}>
                {diferenciaSemanal === null
                  ? "Sin comparación"
                  : `${diferenciaSemanal > 0 ? "+" : ""}${diferenciaSemanal}%`}
              </h2>
              <span style={{ fontSize: 13, color: "#64748b" }}>
                Respecto a la semana anterior
              </span>
            </div>
          </div>
        </Card>

        {/* GRÁFICOS DE TIEMPO */}
        <div>
          <h3 style={{ margin: "0 0 12px" }}>Análisis de tus hábitos de estudio</h3>

          <div className="charts">
            <Card title="Horas de estudio por semana" subtitle="Evolución durante las últimas 6 semanas">
              <Grafico>
                <BarChart data={horasPorSemana}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="semana" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} unit=" h" />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v} h`, "Estudio"]} />
                  <Bar dataKey="horas" fill={MORADO} radius={[8, 8, 0, 0]} />
                </BarChart>
              </Grafico>
            </Card>

            <Card title="Actividad diaria" subtitle="Minutos estudiados durante los últimos 14 días">
              <Grafico>
                <LineChart data={evolucionDiaria}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="dia" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} unit=" min" />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v} min`, "Estudio"]} />
                  <Line
                    type="monotone"
                    dataKey="minutos"
                    stroke={AZUL}
                    strokeWidth={3}
                    dot={{ r: 3 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </Grafico>
            </Card>

            <Card title="¿Qué días estudias más?" subtitle="Distribución de tus minutos de estudio por día de la semana">
              <Grafico>
                <BarChart data={estudioPorDia}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="dia" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} unit=" min" />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v} min`, "Estudio"]} />
                  <Bar dataKey="minutos" fill={AZUL} radius={[8, 8, 0, 0]} />
                </BarChart>
              </Grafico>
              {diaMasActivo?.minutos > 0 && (
                <p style={{ fontSize: 13, color: "#64748b", margin: 0 }}>
                  Tu día más activo es <strong>{diaMasActivo.dia}</strong>.
                </p>
              )}
            </Card>

            <Card title="Duración de tus sesiones" subtitle="¿Cuánto suelen durar tus sesiones de estudio?">
              <Grafico>
                <BarChart data={duracionSesiones}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="rango" tickLine={false} axisLine={false} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="cantidad" name="Sesiones" fill={VERDE} radius={[8, 8, 0, 0]} />
                </BarChart>
              </Grafico>
            </Card>
          </div>
        </div>

        {/* ANÁLISIS POR MATERIA */}
        <div>
          <h3 style={{ margin: "0 0 12px" }}>Rendimiento por materia</h3>

          <div className="charts">
            <Card title="Distribución del tiempo" subtitle="Horas dedicadas a cada materia">
              {tiempoPorMateria.length === 0 ? (
                <p className="empty">Registra sesiones de estudio para ver este gráfico.</p>
              ) : (
                <Grafico>
                  <PieChart>
                    <Pie
                      data={tiempoPorMateria}
                      dataKey="horas"
                      nameKey="name"
                      innerRadius={60}
                      outerRadius={95}
                      paddingAngle={3}
                    >
                      {tiempoPorMateria.map((m) => (
                        <Cell key={m.name} fill={m.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v} h`, "Tiempo"]} />
                    <Legend />
                  </PieChart>
                </Grafico>
              )}
              {materiaMasEstudiada && (
                <p style={{ fontSize: 13, color: "#64748b", margin: 0 }}>
                  Más estudiada: <strong>{materiaMasEstudiada.name}</strong> ({materiaMasEstudiada.horas} h).
                </p>
              )}
            </Card>

            <Card title="Tareas por materia" subtitle="Compara tareas entregadas y pendientes">
              {tareasGrafico.length === 0 ? (
                <p className="empty">Todavía no hay tareas registradas.</p>
              ) : (
                <Grafico>
                  <BarChart data={tareasGrafico}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="name" tickLine={false} axisLine={false} />
                    <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend />
                    <Bar dataKey="completadas" stackId="a" fill={VERDE} name="Entregadas" />
                    <Bar dataKey="pendientes" stackId="a" fill="#cbd5e1" name="Pendientes" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </Grafico>
              )}
            </Card>

            <Card title="Cumplimiento de tareas" subtitle="Proporción entre tareas entregadas y pendientes">
              {totalTareas === 0 ? (
                <p className="empty">Aún no tienes tareas registradas.</p>
              ) : (
                <>
                  <Grafico>
                    <PieChart>
                      <Pie
                        data={distribucionTareas}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={60}
                        outerRadius={95}
                        paddingAngle={4}
                      >
                        {distribucionTareas.map((item, i) => (
                          <Cell key={item.name} fill={coloresTareas[i]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={tooltipStyle} />
                      <Legend />
                    </PieChart>
                  </Grafico>
                  <div style={{ textAlign: "center" }}>
                    <strong style={{ fontSize: 26, color: VERDE }}>{porcentajeTareas}%</strong>
                    <p style={{ color: "#64748b", fontSize: 13, margin: 0 }}>
                      de tus tareas han sido entregadas
                    </p>
                  </div>
                </>
              )}
            </Card>

            <Card title="Detalle por materia" subtitle="Porcentaje de tareas entregadas en cada materia">
              {tareasGrafico.length === 0 ? (
                <p className="empty">No hay tareas para analizar.</p>
              ) : (
                <div style={{ display: "grid", gap: 16 }}>
                  {tareasGrafico.map((m) => (
                    <div key={m.idMateria}>
                      <div style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 10,
                        marginBottom: 7,
                        fontSize: 13,
                      }}>
                        <strong>{m.nombre}</strong>
                        <strong style={{ color: m.porcentaje >= 70 ? VERDE : NARANJA }}>
                          {m.porcentaje}%
                        </strong>
                      </div>
                      <div style={{
                        height: 9,
                        borderRadius: 20,
                        overflow: "hidden",
                        background: "#e2e8f0",
                      }}>
                        <div style={{
                          width: `${m.porcentaje}%`,
                          height: "100%",
                          borderRadius: 20,
                          background: m.porcentaje >= 70 ? VERDE : NARANJA,
                          transition: "width .3s ease",
                        }} />
                      </div>
                      <span style={{ color: "#64748b", fontSize: 12 }}>
                        {m.completadas} entregadas · {m.pendientes} pendientes
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>

        {/* OBJETIVOS */}
        <Card title="Progreso de tus objetivos" subtitle="Consulta cuánto has avanzado en cada meta personal">
          {metas.length === 0 ? (
            <p className="empty">Aún no tienes metas registradas.</p>
          ) : (
            <div className="metas" style={{ display: "grid", gap: 18 }}>
              {metas.map((m) => {
                const pct = m.valorObjetivo > 0
                  ? Math.min(Math.round((m.valorActual / m.valorObjetivo) * 100), 100)
                  : 0;

                return (
                  <div key={m.idMeta}>
                    <ProgressBar
                      label={`${m.descripcion} (${pct}%)`}
                      value={m.valorActual}
                      max={m.valorObjetivo}
                      variant={pct >= 100 ? "success" : "xp"}
                      showValue
                    />
                    <span style={{ fontSize: 12, color: "#64748b" }}>
                      {pct >= 100
                        ? "¡Meta alcanzada! Excelente trabajo."
                        : `Llevas ${m.valorActual} de ${m.valorObjetivo}. ¡Sigue avanzando!`}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* RECOMENDACIONES */}
        <div>
          <h3 style={{ margin: "0 0 12px" }}>Análisis y recomendaciones</h3>
          <Card subtitle="Observaciones generadas a partir de tu actividad registrada">
            <div style={{ display: "grid", gap: 12 }}>
              {recomendaciones.map((r, i) => (
                <Insight
                  key={i}
                  icon={r.icon}
                  title={r.title}
                  description={r.description}
                  color={r.color}
                />
              ))}

              {recomendaciones.length === 0 && (
                <p className="empty">Todavía no hay suficiente actividad para generar recomendaciones.</p>
              )}

              {materiaConMejorCumplimiento && (
                <Insight
                  icon="🏅"
                  title="Tu mejor cumplimiento"
                  description={`${materiaConMejorCumplimiento.nombre} tiene el mayor porcentaje de tareas entregadas (${materiaConMejorCumplimiento.porcentaje}%).`}
                  color={VERDE}
                />
              )}
            </div>
          </Card>
        </div>

      </div>
    </>
  );
}

export default Estadisticas;
