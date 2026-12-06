import PageHeader from "../components/layout/PageHeader";
import { Card, Badge, ProgressBar } from "../components/ui";
import { estudiantes, insignias, estudiantesInsignias, desafios, desafiosEstudiante } from "../datos_en_duro";
import { calcularNivel } from "../utils/nivel";
import { HOY, diasHasta, formatearFecha } from "../utils/fechas";

const UNIDAD = { sesiones: "sesiones", tareas: "tareas", minutos: "min" };
const categoria = (p) => (p < 200 ? "bronce" : p < 600 ? "plata" : p < 1500 ? "oro" : "legendaria");

function Gamificacion() {
  const usuario = estudiantes.find((e) => e.idEstudiante === 1);
  const { nivel, puntosEnNivel, puntosPorNivel } = calcularNivel(usuario.totalPuntos);

  const obtenidas = estudiantesInsignias.filter((e) => e.idEstudiante === 1);
  const idsObtenidas = obtenidas.map((o) => o.idInsignia);
  const desbloqueadas = insignias.filter((i) => idsObtenidas.includes(i.idInsignia));
  const pendientes = insignias.filter((i) => !idsObtenidas.includes(i.idInsignia));
  const historial = [...obtenidas]
    .sort((a, b) => b.fechaObtenida.localeCompare(a.fechaObtenida))
    .map((o) => ({ ...o, insignia: insignias.find((i) => i.idInsignia === o.idInsignia) }));

  const lista = desafios.map((d) => ({
    ...d,
    progreso: desafiosEstudiante.find((x) => x.idDesafio === d.idDesafio && x.idEstudiante === 1)?.progresoActual ?? 0,
  }));

  return (
    <>
      <PageHeader titulo="Gamificación" descripcion="Tus insignias, desafíos y logros." />

      <div className="stack">
        <div className="stat-cards">
          <Card className="stat-card">
            <span className="stat-card__label">Nivel actual</span>
            <span className="stat-card__value">Nivel {nivel}</span>
            <ProgressBar value={puntosEnNivel} max={puntosPorNivel} size="sm" />
          </Card>
          <Card className="stat-card">
            <span className="stat-card__label">Puntos totales</span>
            <span className="stat-card__value">⭐ {usuario.totalPuntos}</span>
          </Card>
          <Card className="stat-card">
            <span className="stat-card__label">Racha actual / máxima</span>
            <span className="stat-card__value">🔥 {usuario.rachaActual} / {usuario.rachaMax}</span>
          </Card>
        </div>

        <Card title="Insignias desbloqueadas" subtitle={`${desbloqueadas.length} de ${insignias.length}`}>
          <div className="insignias-grid">
            {desbloqueadas.map((i) => (
              <div key={i.idInsignia} className={`insignia insignia--${categoria(i.puntosNecesarios)}`}>
                <span className="insignia__icon">{i.logo}</span>
                <span className="insignia__name">{i.nombre}</span>
                <span className="insignia__desc">{i.descripcion}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Insignias pendientes">
          <div className="insignias-grid">
            {pendientes.map((i) => (
              <div key={i.idInsignia} className={`insignia insignia--${categoria(i.puntosNecesarios)} insignia--bloqueada`}>
                <span className="insignia__icon">{i.logo}</span>
                <span className="insignia__name">{i.nombre}</span>
                <span className="insignia__desc">{i.descripcion}</span>
                <ProgressBar value={Math.min(usuario.totalPuntos, i.puntosNecesarios)} max={i.puntosNecesarios} size="sm" />
                <span className="insignia__desc">{i.puntosNecesarios} pts</span>
              </div>
            ))}
          </div>
        </Card>

        <div className="grid-2">
          <Card title="Desafíos semanales">
            <div className="item-list">
              {lista.map((d) => {
                const completo = d.progreso >= d.valorObjetivo;
                return (
                  <div className="desafio" key={d.idDesafio}>
                    <div className="row row--between">
                      <div>
                        <p className="item__title">{d.nombre}</p>
                        <p className="item__sub">{d.descripcion}</p>
                      </div>
                      <Badge variant={completo ? "success" : "warning"} size="sm">
                        {completo ? "✓ Completado" : `+${d.puntosRecompensa} pts`}
                      </Badge>
                    </div>
                    <ProgressBar
                      value={Math.min(d.progreso, d.valorObjetivo)}
                      max={d.valorObjetivo}
                      variant={completo ? "success" : "xp"}
                      size="sm"
                    />
                    <p className="item__sub">
                      {d.progreso} / {d.valorObjetivo} {UNIDAD[d.tipo]} · {diasHasta(d.fechaFin) >= 0 ? `quedan ${diasHasta(d.fechaFin)} días` : "finalizado"}
                    </p>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card title="Historial de logros">
            <div className="item-list">
              {historial.map((h) => (
                <div className="item" key={h.idInsignia}>
                  <div>
                    <p className="item__title">{h.insignia.logo} {h.insignia.nombre}</p>
                    <p className="item__sub">{h.insignia.descripcion}</p>
                  </div>
                  <Badge variant="neutral" size="sm">{formatearFecha(h.fechaObtenida)}</Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}

export default Gamificacion;