import { Link } from "react-router-dom";
import PageHeader from "../components/layout/PageHeader";
import { Card, Button, Avatar, Badge, Input } from "../components/ui";
import { estudiantes, insignias, estudiantesInsignias, metas } from "../datos_en_duro";
import { calcularNivel } from "../utils/nivel";

const PREFERENCIAS = [
  "Recordatorios de tareas próximas a vencer",
  "Avisos de exámenes",
  "Alertas de racha en riesgo",
  "Nuevos desafíos semanales",
  "Solicitudes de amistad",
];

function Perfil() {
  const usuario = estudiantes.find((e) => e.idEstudiante === 1);
  const { nivel } = calcularNivel(usuario.totalPuntos);
  const obtenidas = estudiantesInsignias
    .filter((e) => e.idEstudiante === 1)
    .map((e) => insignias.find((i) => i.idInsignia === e.idInsignia));
  const metaHoras = metas.find((m) => m.idEstudiante === 1)?.valorObjetivo ?? 10;

  return (
    <>
      <PageHeader titulo="Perfil y configuración" descripcion="Tu información y preferencias." />

      <div className="perfil-grid">
        <div className="stack">
          <Card>
            <div className="perfil-head">
              <Avatar nombre={usuario.nombre} size="lg" />
              <h2>{usuario.nombre}</h2>
              <p className="text-muted">{usuario.correo}</p>
              <div className="row">
                <Badge variant="primary">Nivel {nivel}</Badge>
                <Badge variant="warning">⭐ {usuario.totalPuntos} pts</Badge>
                <Badge variant="danger">🔥 {usuario.rachaActual}</Badge>
              </div>
              <Link to="/login"><Button variant="secondary" size="sm">Cerrar sesión</Button></Link>
            </div>
          </Card>

          <Card title="Insignias obtenidas">
            <div className="row" style={{ gap: "var(--space-4)" }}>
              {obtenidas.map((i) => (
                <span key={i.idInsignia} title={i.nombre} style={{ fontSize: "2rem" }}>{i.logo}</span>
              ))}
            </div>
          </Card>
        </div>

        <div className="stack">
          <Card title="Información del estudiante">
            <div className="form-grid">
              <Input label="Nombre" defaultValue={usuario.nombre} />
              <Input label="Correo" type="email" defaultValue={usuario.correo} />
            </div>
            <div className="row" style={{ marginTop: "var(--space-5)", justifyContent: "flex-end" }}>
              <Button>Guardar cambios</Button>
            </div>
          </Card>

          <Card title="Objetivos semanales">
            <div className="form-grid">
              <Input label="Horas de estudio" type="number" min="1" defaultValue={metaHoras} />
              <Input label="Tareas a completar" type="number" min="1" defaultValue={5} />
              <Input label="Sesiones de estudio" type="number" min="1" defaultValue={5} />
            </div>
            <div className="row" style={{ marginTop: "var(--space-5)", justifyContent: "flex-end" }}>
              <Button>Guardar objetivos</Button>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}

export default Perfil;