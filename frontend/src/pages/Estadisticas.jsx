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
const tooltipStyle = { borderRadius: 12, border: "1px solid #e2e8f0", boxShadow: "0 4px 12px rgba(15,23,42,.08)" };

function Grafico({ children }) {
  return <ResponsiveContainer width="100%" height={260}>{children}</ResponsiveContainer>;
}

function Estadisticas() {
  const { idEstudiante } = useAuth();
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;
    async function cargar() {
      try {
        const [resumen, sesiones, metas, racha] = await Promise.all([
          estudiantesApi.estadisticas(idEstudiante),
          sesionesApi.listar(idEstudiante),
          metasApi.listar(idEstudiante),
          estudiantesApi.racha(idEstudiante),
        ]);
        const tareasPorMateria = await Promise.all(
          resumen.porMateria.map(async (m) => {
            const t = await tareasApi.listar(idEstudiante, m.idMateria);
            return {
              name: m.codigo,
              completadas: t.filter((x) => x.estado === "entregada").length,
              pendientes: t.filter((x) => x.estado !== "entregada").length,
            };
          })
        );
        if (activo) setDatos({ resumen, sesiones, metas, racha, tareasPorMateria });
      } catch (err) {
        if (activo) setError(err.message);
      }
    }
    cargar();
    return () => {
      activo = false;
    };
  }, [idEstudiante]);

  if (error) return <p className="field__message field__message--error">{error}</p>;
  if (!datos) return <p className="empty">Cargando...</p>;

  const { resumen, sesiones, metas, racha, tareasPorMateria } = datos;

  const tiempoPorMateria = resumen.porMateria
    .filter((m) => m.horas > 0)
    .map((m) => ({ name: m.nombre, horas: m.horas, color: colorMateria(m.idMateria) }));

  // Horas de las últimas 6 semanas (semanas que empiezan en lunes)
  const lunesActual = lunesDe(HOY);
  const horasPorSemana = Array.from({ length: 6 }, (_, i) => {
    const inicio = sumarDias(lunesActual, -7 * (5 - i));
    const fin = sumarDias(inicio, 6);
    const min = sesiones.filter((s) => s.fecha >= inicio && s.fecha <= fin).reduce((t, s) => t + minutosSesion(s), 0);
    return { semana: formatearFecha(inicio), horas: Math.round((min / 60) * 10) / 10 };
  });

  const porDia = {};
  sesiones.forEach((s) => (porDia[s.fecha] = (porDia[s.fecha] || 0) + minutosSesion(s)));
  const evolucion = Object.entries(porDia)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([fecha, minutos]) => ({ dia: formatearFecha(fecha), minutos }));

  const totalTareas = tareasPorMateria.reduce((t, m) => t + m.completadas + m.pendientes, 0);
  const entregadas = tareasPorMateria.reduce((t, m) => t + m.completadas, 0);

  return (
    <>
      <PageHeader titulo="Estadísticas" descripcion="Tu rendimiento académico en gráficos." />

      <div className="stack">
        <div className="stat-cards">
          <Card className="stat-card"><span className="stat-card__label">Horas registradas</span><span className="stat-card__value">{resumen.totalHoras} h</span></Card>
          <Card className="stat-card"><span className="stat-card__label">Sesiones de estudio</span><span className="stat-card__value">{resumen.totalSesiones}</span></Card>
          <Card className="stat-card"><span className="stat-card__label">Tareas entregadas</span><span className="stat-card__value">{entregadas} / {totalTareas}</span></Card>
          <Card className="stat-card"><span className="stat-card__label">Racha actual / máxima</span><span className="stat-card__value">🔥 {racha.rachaActual} / {racha.rachaMax}</span></Card>
        </div>

        <div className="charts">
          <Card title="Horas de estudio por semana">
            <Grafico>
              <BarChart data={horasPorSemana}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="semana" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} unit=" h" />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "#f5f3ff" }} formatter={(v) => [`${v} h`, "Estudio"]} />
                <Bar dataKey="horas" fill={MORADO} radius={[8, 8, 0, 0]} />
              </BarChart>
            </Grafico>
          </Card>

          <Card title="Tiempo por materia">
            {tiempoPorMateria.length === 0 ? (
              <p className="empty">Registra sesiones para ver este gráfico.</p>
            ) : (
              <Grafico>
                <PieChart>
                  <Pie data={tiempoPorMateria} dataKey="horas" nameKey="name" innerRadius={60} outerRadius={95} paddingAngle={3}>
                    {tiempoPorMateria.map((m) => <Cell key={m.name} fill={m.color} />)}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v} h`, "Tiempo"]} />
                  <Legend />
                </PieChart>
              </Grafico>
            )}
          </Card>

          <Card title="Evolución de las sesiones" subtitle="Minutos estudiados por día" className="span-2">
            <Grafico>
              <LineChart data={evolucion}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="dia" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} unit=" min" />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="minutos" stroke={AZUL} strokeWidth={3} dot={{ r: 4, fill: AZUL }} activeDot={{ r: 6 }} />
              </LineChart>
            </Grafico>
          </Card>

          <Card title="Tareas por materia">
            <Grafico>
              <BarChart data={tareasPorMateria}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "#f5f3ff" }} />
                <Legend />
                <Bar dataKey="completadas" stackId="a" fill={VERDE} name="Entregadas" />
                <Bar dataKey="pendientes" stackId="a" fill="#cbd5e1" name="Pendientes" radius={[8, 8, 0, 0]} />
              </BarChart>
            </Grafico>
          </Card>

          <Card title="Cumplimiento de objetivos">
            <div className="metas">
              {metas.length === 0 && <p className="empty">Aún no tienes metas.</p>}
              {metas.map((m) => {
                const pct = Math.round((m.valorActual / m.valorObjetivo) * 100);
                return (
                  <ProgressBar
                    key={m.idMeta}
                    label={`${m.descripcion} (${pct}%)`}
                    value={m.valorActual}
                    max={m.valorObjetivo}
                    variant={pct >= 100 ? "success" : "xp"}
                    showValue
                  />
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}

export default Estadisticas;