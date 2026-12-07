import { useCallback, useEffect, useState } from "react";
import PageHeader from "../components/layout/PageHeader";
import { Card, Avatar, Badge, Button, Input } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { amistades, ranking as rankingApi } from "../lib/api";
import { calcularNivel } from "../utils/nivel";

const MEDALLA = { 1: "🥇", 2: "🥈", 3: "🥉" };

function Ranking() {
  const { idEstudiante } = useAuth();
  const [lista, setLista] = useState([]);
  const [pendientes, setPendientes] = useState([]);
  const [idAmigo, setIdAmigo] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);

  const cargar = useCallback(async () => {
    try {
      const [rank, solicitudes] = await Promise.all([
        rankingApi.listar({ soloAmigos: true }),
        amistades.listar(idEstudiante),
      ]);
      setLista(rank);
      setPendientes(solicitudes.filter((s) => s.estado === "pendiente" && s.direccion === "recibida"));
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }, [idEstudiante]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function responder(idAmistad, estado) {
    try {
      await amistades.responder(idEstudiante, idAmistad, estado);
      await cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  async function enviarSolicitud(e) {
    e.preventDefault();
    setMensaje("");
    setError("");
    try {
      await amistades.enviar(idEstudiante, Number(idAmigo));
      setMensaje("Solicitud enviada");
      setIdAmigo("");
    } catch (err) {
      setError(err.message); // 404 no existe, 409 ya existe, 400 a ti mismo
    }
  }

  const ranking = lista.map((e) => ({ ...e, pos: e.posicion, nivel: calcularNivel(e.totalPuntos).nivel }));
  const podio = [ranking[1], ranking[0], ranking[2]].filter(Boolean);

  return (
    <>
      <PageHeader titulo="Ranking" descripcion="Compite con tus amigos y compañeros." />

      {error && <p className="field__message field__message--error">{error}</p>}
      {cargando && <p className="empty">Cargando ranking...</p>}

      <div className="stack">
        <Card>
          <div className="podio">
            {podio.map((e) => (
              <div key={e.idEstudiante} className={`podio__item podio__item--${e.pos} ${e.idEstudiante === idEstudiante ? "podio__item--yo" : ""}`}>
                <span className="podio__medal">{MEDALLA[e.pos]}</span>
                <Avatar nombre={e.nombre} size="lg" />
                <span className="podio__name">{e.idEstudiante === idEstudiante ? `${e.nombre} (Tú)` : e.nombre}</span>
                <span className="item__sub">{e.totalPuntos} pts</span>
                <div className="podio__block">{e.pos}</div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Clasificación general">
          {ranking.map((e) => (
            <div key={e.idEstudiante} className={`rank-row ${e.idEstudiante === idEstudiante ? "rank-row--yo" : ""}`}>
              <span className="rank-row__pos">{e.pos}</span>
              <Avatar nombre={e.nombre} size="sm" />
              <span>
                <strong>{e.nombre}</strong> {e.idEstudiante === idEstudiante && <Badge variant="primary" size="sm">Tú</Badge>}
              </span>
              <Badge variant="info" size="sm">Nivel {e.nivel}</Badge>
              <span className="rank-row__pts">{e.totalPuntos} pts</span>
            </div>
          ))}
        </Card>

        {pendientes.length > 0 && (
          <Card title="Solicitudes de amistad">
            <div className="item-list">
              {pendientes.map((s) => (
                <div className="item" key={s.idAmistad}>
                  <div className="row"><Avatar nombre={s.amigo.nombre} size="sm" /><span className="item__title">{s.amigo.nombre}</span></div>
                  <div className="row">
                    <Button size="sm" onClick={() => responder(s.idAmistad, "aceptada")}>Aceptar</Button>
                    <Button size="sm" variant="ghost" onClick={() => responder(s.idAmistad, "rechazada")}>Rechazar</Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        <Card title="Agregar amigo">
          <form className="row" onSubmit={enviarSolicitud}>
            <Input type="number" min="1" placeholder="ID del estudiante" required value={idAmigo} onChange={(e) => setIdAmigo(e.target.value)} />
            <Button type="submit">Enviar solicitud</Button>
          </form>
          {mensaje && <p className="item__sub">{mensaje}</p>}
        </Card>
      </div>
    </>
  );
}

export default Ranking;