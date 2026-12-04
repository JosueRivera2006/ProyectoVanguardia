import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, LineChart, Line, Legend,
} from "recharts";
import PageHeader from "../components/layout/PageHeader";
import { Card, ProgressBar } from "../components/ui";
import { materias, tareas, sesionesEstudio, metas, horasPorSemana, rachasConseguidas, estudiantes } from "../datos_en_duro";
import { minutosPorMateria } from "../utils/datos";
import { minutosSesion, formatearFecha } from "../utils/fechas";

const MORADO = "#7c3aed";
const AZUL = "#3b82f6";
const VERDE = "#10b981";
const DORADO = "#f59e0b";
const tooltipStyle = { borderRadius: 12, border: "1px solid #e2e8f0", boxShadow: "0 4px 12px rgba(15,23,42,.08)" };

function Grafico({ children }) {
  return <ResponsiveContainer width="100%" height={260}>{children}</ResponsiveContainer>;
}

function Estadisticas() {
  const usuario = estudiantes.find((e) => e.idEstudiante === 1);

  const tiempoPorMateria = materias.map((m) => ({
    name: m.nombre,
    horas: Math.round((minutosPorMateria(m.idMateria) / 60) * 10) / 10,
    color: m.color,
  }));

  const porDia = {};
  sesionesEstudio.forEach((s) => (porDia[s.fecha] = (porDia[s.fecha] || 0) + minutosSesion(s)));
  const evolucion = Object.entries(porDia)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([fecha, minutos]) => ({ dia: formatearFecha(fecha), minutos }));

  const tareasPorMateria = materias.map((m) => ({
    name: m.codigo,
    completadas: tareas.filter((t) => t.idMateria === m.idMateria && t.estado === "completada").length,
    pendientes: tareas.filter((t) => t.idMateria === m.idMateria && t.estado !== "completada").length,
  }));

  const totalMin = sesionesEstudio.reduce((t, s) => t + minutosSesion(s), 0);
  const completadas = tareas.filter((t) => t.estado === "completada").length;

  return (
    <>
      <PageHeader titulo="Estadísticas" descripcion="Tu rendimiento académico en gráficos." />

      <div className="stack">
        <div className="stat-cards">
          <Card className="stat-card"><span className="stat-card__label">Horas registradas</span><span className="stat-card__value">{Math.round((totalMin / 60) * 10) / 10} h</span></Card>
          <Card className="stat-card"><span className="stat-card__label">Sesiones de estudio</span><span className="stat-card__value">{sesionesEstudio.length}</span></Card>
          <Card className="stat-card"><span className="stat-card__label">Tareas completadas</span><span className="stat-card__value">{completadas} / {tareas.length}</span></Card>
          <Card className="stat-card"><span className="stat-card__label">Racha máxima</span><span className="stat-card__value">🔥 {usuario.rachaMax}</span></Card>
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
            <Grafico>
              <PieChart>
                <Pie data={tiempoPorMateria} dataKey="horas" nameKey="name" innerRadius={60} outerRadius={95} paddingAngle={3}>
                  {tiempoPorMateria.map((m) => <Cell key={m.name} fill={m.color} />)}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v} h`, "Tiempo"]} />
                <Legend />
              </PieChart>
            </Grafico>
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
                <Bar dataKey="completadas" stackId="a" fill={VERDE} name="Completadas" />
                <Bar dataKey="pendientes" stackId="a" fill="#cbd5e1" name="Pendientes" radius={[8, 8, 0, 0]} />
              </BarChart>
            </Grafico>
          </Card>

          <Card title="Rachas conseguidas" subtitle="Días consecutivos por racha">
            <Grafico>
              <BarChart data={rachasConseguidas}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="inicio" tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "#fffbeb" }} formatter={(v) => [`${v} días`, "Racha"]} />
                <Bar dataKey="dias" fill={DORADO} radius={[8, 8, 0, 0]} />
              </BarChart>
            </Grafico>
          </Card>

          <Card title="Cumplimiento de objetivos" className="span-2">
            <div className="metas">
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