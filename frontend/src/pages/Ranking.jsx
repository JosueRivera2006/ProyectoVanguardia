
import { useCallback, useEffect, useState } from "react";
import PageHeader from "../components/layout/PageHeader";
import { Card, Button, Badge, Input, Modal } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { amistades, ranking as rankingApi } from "../lib/api";
import { calcularNivel } from "../utils/nivel";
import { clasesPerfil } from "../utils/personalizacion";

function Ranking() {
  const { idEstudiante } = useAuth();

  const [lista, setLista] = useState([]);
  const [pendientes, setPendientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorPagina, setErrorPagina] = useState("");

  // Estado del modal para agregar amigos.
  const [modal, setModal] = useState(null);
  const [correo, setCorreo] = useState("");
  const [errorModal, setErrorModal] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState("");

  const cargar = useCallback(async () => {
    if (!idEstudiante) return;

    try {
      const [ranking, solicitudes] = await Promise.all([
        rankingApi.listar({ soloAmigos: true }),
        amistades.listar(idEstudiante),
      ]);

      setLista(ranking);

      setPendientes(
        solicitudes.filter(
          (s) => s.estado === "pendiente" && s.direccion === "recibida"
        )
      );

      setErrorPagina("");
    } catch (err) {
      setErrorPagina(err.message || "No se pudo cargar el ranking.");
    } finally {
      setCargando(false);
    }
  }, [idEstudiante]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  function abrirAgregarAmigo() {
    setCorreo("");
    setErrorModal("");
    setMensaje("");
    setModal("agregar");
  }

  function cerrarModal() {
    setModal(null);
    setCorreo("");
    setErrorModal("");
    setMensaje("");
  }

  async function enviarSolicitud() {
    const correoLimpio = correo.trim().toLowerCase();

    if (!correoLimpio) {
      setErrorModal("Ingresa el correo electrónico del estudiante.");
      return;
    }

    setGuardando(true);
    setErrorModal("");
    setMensaje("");

    try {
      await amistades.enviar(idEstudiante, correoLimpio);

      setMensaje("¡Solicitud de amistad enviada correctamente!");
      setCorreo("");

      await cargar();

      // Cerramos el modal después de enviar correctamente.
      setModal(null);
      setMensaje("");
    } catch (err) {
      if (err.status === 404) {
        setErrorModal(
          "No encontramos ningún estudiante registrado con ese correo. Verifica que esté escrito correctamente."
        );
      } else if (err.status === 409) {
        setErrorModal(
          "Ya existe una solicitud de amistad o ya son amigos."
        );
      } else if (err.status === 400) {
        setErrorModal(
          err.message || "No puedes enviarte una solicitud a ti mismo."
        );
      } else {
        setErrorModal(
          err.message || "No se pudo enviar la solicitud. Inténtalo nuevamente."
        );
      }
    } finally {
      setGuardando(false);
    }
  }

  async function responder(idAmistad, estado) {
    try {
      await amistades.responder(idEstudiante, idAmistad, estado);
      await cargar();
    } catch (err) {
      setErrorPagina(err.message || "No se pudo responder la solicitud.");
    }
  }

  const podio = [
    lista.find((e) => e.posicion === 2) ?? lista[1],
    lista.find((e) => e.posicion === 1) ?? lista[0],
    lista.find((e) => e.posicion === 3) ?? lista[2],
  ].filter(Boolean);

  const estilosPodio = {
    1: {
      color: "#D69E18",
      fondo: "linear-gradient(145deg, #FFF4C2, #FFE08A)",
      altura: 145,
      medalla: "🥇",
    },
    2: {
      color: "#64748B",
      fondo: "linear-gradient(145deg, #F1F5F9, #CBD5E1)",
      altura: 110,
      medalla: "🥈",
    },
    3: {
      color: "#B77943",
      fondo: "linear-gradient(145deg, #FCE7D5, #EAB58C)",
      altura: 90,
      medalla: "🥉",
    },
  };

  return (
    <>
      <PageHeader
        titulo="Ranking"
        descripcion="Compite con tus amigos y alcanza nuevas posiciones."
        acciones={
          <Button icon="＋" onClick={abrirAgregarAmigo}>
            Agregar amigo
          </Button>
        }
      />

      {errorPagina && (
        <p className="field__message field__message--error">
          {errorPagina}
        </p>
      )}

      {/* Resumen */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "16px",
          marginBottom: "28px",
        }}
      >
        <Card>
          <div style={{ padding: "20px" }}>
            <span style={{ color: "#64748B", fontSize: "14px" }}>
              Estudiantes en el ranking
            </span>
            <h2 style={{ fontSize: "30px", margin: "8px 0 0" }}>
              {lista.length}
            </h2>
          </div>
        </Card>

        <Card>
          <div style={{ padding: "20px" }}>
            <span style={{ color: "#64748B", fontSize: "14px" }}>
              Solicitudes recibidas
            </span>
            <h2
              style={{
                fontSize: "30px",
                color: "#2563EB",
                margin: "8px 0 0",
              }}
            >
              {pendientes.length}
            </h2>
          </div>
        </Card>
      </div>

      {/* Podio */}
      {!cargando && lista.length > 0 && (
        <Card>
          <div style={{ padding: "24px 18px" }}>
            <h3
              style={{
                textAlign: "center",
                margin: "0 0 30px",
                color: "#334155",
              }}
            >
              🏆 Los mejores del ranking
            </h3>

            <div
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "flex-end",
                gap: "12px",
                maxWidth: "650px",
                margin: "0 auto",
              }}
            >
              {podio.map((estudiante) => {
                const posicion =
                  estudiante.posicion ?? lista.indexOf(estudiante) + 1;

                const estilo =
                  estilosPodio[posicion] ?? estilosPodio[3];

                return (
                  <div
                    key={estudiante.idEstudiante}
                    className={clasesPerfil(estudiante)}
                    style={{
                      flex: 1,
                      minWidth: 0,
                      maxWidth: "180px",
                      textAlign: "center",
                    }}
                  >
                    <div style={{ fontSize: "30px", marginBottom: "8px" }}>
                      {estilo.medalla}
                    </div>

                    <strong
                      style={{
                        display: "block",
                        color: "var(--color-text)",
                        overflowWrap: "anywhere",
                        fontSize: "14px",
                      }}
                    >
                      {estudiante.nombre}
                    </strong>

                    <p
                      style={{
                        color: "#64748B",
                        fontSize: "12px",
                        margin: "5px 0 12px",
                      }}
                    >
                      {estudiante.totalPuntos} puntos
                    </p>

                    <div
                      style={{
                        height: `${estilo.altura}px`,
                        background: estilo.fondo,
                        borderRadius: "12px 12px 0 0",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "32px",
                        fontWeight: "900",
                        color: estilo.color,
                      }}
                    >
                      {posicion}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      )}

      {/* Clasificación */}
      <div style={{ marginTop: "24px" }}>
        <Card>
          <div style={{ padding: "20px" }}>
            <h3 style={{ margin: "0 0 18px", color: "#1E293B" }}>
              Clasificación de amigos
            </h3>

            {cargando ? (
              <p className="empty">Cargando ranking...</p>
            ) : lista.length === 0 ? (
              <div style={{ textAlign: "center", padding: "30px 15px" }}>
                <div style={{ fontSize: "40px" }}>👥</div>
                <h3 style={{ color: "#334155" }}>
                  Todavía no tienes amigos
                </h3>
                <p style={{ color: "#64748B" }}>
                  Agrega compañeros para comparar sus puntos y avanzar juntos.
                </p>
                <Button onClick={abrirAgregarAmigo}>
                  Agregar mi primer amigo
                </Button>
              </div>
            ) : (
              lista.map((estudiante, index) => {
                const posicion = estudiante.posicion ?? index + 1;
                const nivel = calcularNivel(estudiante.totalPuntos);

                return (
                  <div
                    key={estudiante.idEstudiante}
                    className={clasesPerfil(estudiante)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      marginBottom: "10px",
                      gap: "14px",
                      padding: "15px 10px",
                      borderBottom:
                        index !== lista.length - 1
                          ? "1px solid #E2E8F0"
                          : "none",
                      flexWrap: "wrap",
                    }}
                  >
                    <div
                      style={{
                        width: "35px",
                        height: "35px",
                        minWidth: "35px",
                        borderRadius: "50%",
                        backgroundColor:
                          posicion === 1
                            ? "#FEF3C7"
                            : posicion === 2
                              ? "#E2E8F0"
                              : posicion === 3
                                ? "#FFEDD5"
                                : "#F1F5F9",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        fontWeight: "800",
                        color: "#334155",
                        boxShadow: "0 0 0 4px var(--marco, transparent)",
                      }}
                    >
                      {posicion}
                    </div>

                    <div style={{ flex: 1, minWidth: "120px" }}>
                      <strong style={{ color: "var(--color-text)" }}>
                        {estudiante.nombre}
                      </strong>
                      <div
                        style={{
                          fontSize: "13px",
                          color: "#64748B",
                          marginTop: "4px",
                        }}
                      >
                        Nivel: {nivel?.nivel ?? "Nivel"}
                      </div>
                    </div>

                    <div style={{ textAlign: "right" }}>
                      <strong style={{ color: "#2563EB", fontSize: "17px" }}>
                        {estudiante.totalPuntos}
                      </strong>
                      <div style={{ color: "#94A3B8", fontSize: "12px" }}>
                        puntos
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Card>
      </div>

      {/* Solicitudes recibidas */}
      {pendientes.length > 0 && (
        <div style={{ marginTop: "28px" }}>
          <h3 style={{ color: "#1E293B", marginBottom: "14px" }}>
            Solicitudes de amistad
          </h3>

          <div style={{ display: "grid", gap: "12px" }}>
            {pendientes.map((solicitud) => (
              <Card key={solicitud.idAmistad}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "12px",
                    padding: "16px",
                    flexWrap: "wrap",
                  }}
                >
                  <div>
                    <strong style={{ color: "#1E293B" }}>
                      {solicitud.amigo?.nombre ?? "Estudiante"}
                    </strong>
                    <p
                      style={{
                        color: "#64748B",
                        fontSize: "13px",
                        margin: "5px 0 0",
                      }}
                    >
                      Quiere agregarte como amigo.
                    </p>
                  </div>

                  <div style={{ display: "flex", gap: "8px" }}>
                    <Button
                      size="sm"
                      onClick={() =>
                        responder(solicitud.idAmistad, "aceptada")
                      }
                    >
                      Aceptar
                    </Button>

                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() =>
                        responder(solicitud.idAmistad, "rechazada")
                      }
                    >
                      Rechazar
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Modal para agregar amigo */}
      <Modal
        open={Boolean(modal)}
        onClose={cerrarModal}
        title="Agregar amigo"
        footer={
          <>
            <Button variant="ghost" onClick={cerrarModal}>
              Cancelar
            </Button>

            <Button onClick={enviarSolicitud} disabled={guardando}>
              {guardando ? "Enviando..." : "Enviar solicitud"}
            </Button>
          </>
        }
      >
        <div className="form-grid">
          <div className="full">
            <p style={{ color: "#64748B", marginTop: 0 }}>
              Ingresa el correo electrónico con el que tu compañero se
              registró en la plataforma.
            </p>

            <Input
              label="Correo electrónico"
              type="email"
              placeholder="ejemplo@correo.com"
              value={correo}
              onChange={(e) => {
                setCorreo(e.target.value);
                setErrorModal("");
              }}
              error={errorModal}
            />
          </div>
        </div>
      </Modal>
    </>
  );
}

export default Ranking;
