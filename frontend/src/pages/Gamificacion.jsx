import { useCallback, useEffect, useState } from "react";
import PageHeader from "../components/layout/PageHeader";
import { Card, Badge, Button, ProgressBar } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { desafios as desafiosApi, estudiantes as estudiantesApi } from "../lib/api";
import { insignias as catalogo } from "../datos_en_duro"; // catálogo completo (mismo del seed)
import { calcularNivel } from "../utils/nivel";
import { diasHasta, formatearFecha } from "../utils/fechas";

const categoria = (p) => (p < 200 ? "bronce" : p < 600 ? "plata" : p < 1500 ? "oro" : "legendaria");

function Gamificacion() {
  const { idEstudiante } = useAuth();
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState("");

  const cargar = useCallback(async () => {
    try {
      const [perfil, obtenidas, disponibles, mios] = await Promise.all([
        estudiantesApi.obtener(idEstudiante),
        estudiantesApi.insignias(idEstudiante),
        desafiosApi.disponibles(),
        desafiosApi.mios(idEstudiante),
      ]);
      setDatos({ perfil, obtenidas, disponibles, idsUnidos: new Set(mios.map((d) => d.idDesafio)) });
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }, [idEstudiante]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function unirse(idDesafio) {
    try {
      await desafiosApi.unirse(idEstudiante, idDesafio);
      await cargar();
    } catch (err) {
      setError(err.message); // 409 "Ya participa en este desafío"
    }
  }

  if (!datos) return error ? <p className="field__message field__message--error">{error}</p> : <p className="empty">Cargando...</p>;

  const { perfil: usuario, obtenidas, disponibles, idsUnidos } = datos;
  const { nivel, puntosEnNivel, puntosPorNivel } = calcularNivel(usuario.totalPuntos);

  // Se comparan por nombre porque los ids de la base de datos pueden diferir del catálogo local
  const nombresObtenidos = new Set(obtenidas.map((o) => o.nombre));
  const pendientes = catalogo.filter((i) => !nombresObtenidos.has(i.nombre));
  const historial = [...obtenidas].sort((a, b) => b.fechaObtenida.localeCompare(a.fechaObtenida));

  return (
    <>
      <PageHeader titulo="Gamificación" descripcion="Tus insignias, desafíos y logros." />

      {error && <p className="field__message field__message--error">{error}</p>}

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

        <Card title="Insignias desbloqueadas" subtitle={`${obtenidas.length} de ${catalogo.length}`}>
          <div className="insignias-grid">
            {obtenidas.length === 0 && <p className="empty">Aún no tienes insignias. ¡Registra tu primera sesión!</p>}
            {obtenidas.map((i) => (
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
              <div key={i.nombre} className={`insignia insignia--${categoria(i.puntosNecesarios)} insignia--bloqueada`}>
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
          <Card title="Desafíos disponibles">
            <div className="item-list">
              {disponibles.length === 0 && <p className="empty">No hay desafíos disponibles por ahora.</p>}
              {disponibles.map((d) => {
                const unido = idsUnidos.has(d.idDesafio);
                const dias = diasHasta(d.fechaFin);
                return (
                  <div className="desafio" key={d.idDesafio}>
                    <div className="row row--between">
                      <div>
                        <p className="item__title">{d.nombre}</p>
                        <p className="item__sub">{d.descripcion}</p>
                        <p className="item__sub">
                          {formatearFecha(d.fechaInicio)} – {formatearFecha(d.fechaFin)} · {dias >= 0 ? `quedan ${dias} días` : "finalizado"}
                        </p>
                      </div>
                      <div className="row">
                        <Badge variant="warning" size="sm">+{d.puntosRecompensa} pts</Badge>
                        {unido ? (
                          <Badge variant="success" size="sm">✓ Participas</Badge>
                        ) : (
                          <Button size="sm" onClick={() => unirse(d.idDesafio)}>Unirme</Button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card title="Historial de logros">
            <div className="item-list">
              {historial.length === 0 && <p className="empty">Todavía no hay logros.</p>}
              {historial.map((h) => (
                <div className="item" key={h.idInsignia}>
                  <div>
                    <p className="item__title">{h.logo} {h.nombre}</p>
                    <p className="item__sub">{h.descripcion}</p>
                  </div>
                  <Badge variant="neutral" size="sm">{formatearFecha(h.fechaObtenida.slice(0, 10))}</Badge>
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