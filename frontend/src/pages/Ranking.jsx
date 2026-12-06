import PageHeader from "../components/layout/PageHeader";
import { Card, Avatar, Badge, Button } from "../components/ui";
import { estudiantes, solicitudesAmistad } from "../datos_en_duro";
import { calcularNivel } from "../utils/nivel";

const MEDALLA = { 1: "🥇", 2: "🥈", 3: "🥉" };
const ID_USUARIO = 1;

function Ranking() {
  const amigos = solicitudesAmistad
    .filter((s) => s.estado === "aceptada" && (s.idEstudiante1 === ID_USUARIO || s.idEstudiante2 === ID_USUARIO))
    .map((s) => (s.idEstudiante1 === ID_USUARIO ? s.idEstudiante2 : s.idEstudiante1));

  const ranking = estudiantes
    .filter((e) => e.idEstudiante === ID_USUARIO || amigos.includes(e.idEstudiante))
    .sort((a, b) => b.totalPuntos - a.totalPuntos)
    .map((e, i) => ({ ...e, pos: i + 1, nivel: calcularNivel(e.totalPuntos).nivel }));

  const pendientes = solicitudesAmistad
    .filter((s) => s.estado === "pendiente" && s.idEstudiante2 === ID_USUARIO)
    .map((s) => estudiantes.find((e) => e.idEstudiante === s.idEstudiante1));

  const podio = [ranking[1], ranking[0], ranking[2]].filter(Boolean);

  return (
    <>
      <PageHeader titulo="Ranking" descripcion="Compite con tus amigos y compañeros." />

      <div className="stack">
        <Card>
          <div className="podio">
            {podio.map((e) => (
              <div key={e.idEstudiante} className={`podio__item podio__item--${e.pos} ${e.idEstudiante === ID_USUARIO ? "podio__item--yo" : ""}`}>
                <span className="podio__medal">{MEDALLA[e.pos]}</span>
                <Avatar nombre={e.nombre} size="lg" />
                <span className="podio__name">{e.idEstudiante === ID_USUARIO ? `${e.nombre} (Tú)` : e.nombre}</span>
                <span className="item__sub">{e.totalPuntos} pts</span>
                <div className="podio__block">{e.pos}</div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Clasificación general">
          {ranking.map((e) => (
            <div key={e.idEstudiante} className={`rank-row ${e.idEstudiante === ID_USUARIO ? "rank-row--yo" : ""}`}>
              <span className="rank-row__pos">{e.pos}</span>
              <Avatar nombre={e.nombre} size="sm" />
              <span>
                <strong>{e.nombre}</strong> {e.idEstudiante === ID_USUARIO && <Badge variant="primary" size="sm">Tú</Badge>}
              </span>
              <Badge variant="info" size="sm">Nivel {e.nivel}</Badge>
              <span className="rank-row__pts">{e.totalPuntos} pts</span>
            </div>
          ))}
        </Card>

        {pendientes.length > 0 && (
          <Card title="Solicitudes de amistad">
            <div className="item-list">
              {pendientes.map((p) => (
                <div className="item" key={p.idEstudiante}>
                  <div className="row"><Avatar nombre={p.nombre} size="sm" /><span className="item__title">{p.nombre}</span></div>
                  <div className="row">
                    <Button size="sm">Aceptar</Button>
                    <Button size="sm" variant="ghost">Rechazar</Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </>
  );
}

export default Ranking;