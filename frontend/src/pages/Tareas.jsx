import { useCallback, useEffect, useState } from "react";
import PageHeader from "../components/layout/PageHeader";
import { Card, Button, Badge, Input, Select, Modal } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { materias as materiasApi, tareas as tareasApi } from "../lib/api";
import { HOY, diasHasta, formatearFecha } from "../utils/fechas";
import { colorMateria } from "../utils/color";
import { VARIANTE_PRIORIDAD, VARIANTE_ESTADO, mayuscula } from "../utils/etiquetas";

const OPC_PRIORIDAD = ["alta", "media", "baja"].map((v) => ({ value: v, label: mayuscula(v) }));
const OPC_ESTADO = [{ value: "pendiente", label: "Pendiente" }, { value: "entregada", label: "Entregada" }];
const OPC_DIFICULTAD = [
  { value: "facil", label: "Fácil (20 pts)" },
  { value: "media", label: "Media (40 pts)" },
  { value: "dificil", label: "Difícil (60 pts)" },
];

function urgencia(t) {
  if (t.estado === "entregada") return null;
  const d = diasHasta(t.fechaEntrega);
  if (d < 0) return { texto: "Vencida", variante: "danger" };
  if (d === 0) return { texto: "Vence hoy", variante: "danger" };
  if (d <= 2) return { texto: `Vence en ${d} d`, variante: "warning" };
  return null;
}

const vacio = (idMateria = "") => ({
  titulo: "", idMateria, estado: "pendiente", fechaAsignada: HOY, fechaEntrega: HOY,
  prioridad: "media", dificultad: "media", descripcion: "",
});

function Tareas() {
  const { idEstudiante, refrescarUsuario } = useAuth();
  const [materias, setMaterias] = useState([]);
  const [tareas, setTareas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorPagina, setErrorPagina] = useState("");

  const [busqueda, setBusqueda] = useState("");
  const [fMateria, setFMateria] = useState("");
  const [fPrioridad, setFPrioridad] = useState("");
  const [fEstado, setFEstado] = useState("");

  const [modal, setModal] = useState(null); // null | "nueva" | tarea
  const [eliminar, setEliminar] = useState(null);
  const [form, setForm] = useState(vacio());
  const [errorModal, setErrorModal] = useState("");
  const [guardando, setGuardando] = useState(false);
  const t = modal && modal !== "nueva" ? modal : null;

  const cargar = useCallback(async () => {
    try {
      const mats = await materiasApi.listar(idEstudiante);
      const porMateria = await Promise.all(
        mats.map(async (m) => (await tareasApi.listar(idEstudiante, m.idMateria)).map((x) => ({ ...x, idMateria: m.idMateria })))
      );
      setMaterias(mats);
      setTareas(porMateria.flat());
      setErrorPagina("");
    } catch (err) {
      setErrorPagina(err.message);
    } finally {
      setCargando(false);
    }
  }, [idEstudiante]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const materiaPorId = (id) => materias.find((m) => m.idMateria === id);
  const OPC_MATERIAS = materias.map((m) => ({ value: m.idMateria, label: m.nombre }));

  const visibles = tareas
    .filter(
      (x) =>
        x.titulo.toLowerCase().includes(busqueda.toLowerCase()) &&
        (!fMateria || x.idMateria === Number(fMateria)) &&
        (!fPrioridad || x.prioridad === fPrioridad) &&
        (!fEstado || x.estado === fEstado)
    )
    .sort((a, b) => a.fechaEntrega.localeCompare(b.fechaEntrega));

  function abrir(tarea) {
    setErrorModal("");
    setForm(
      tarea === "nueva"
        ? vacio(materias[0]?.idMateria ?? "")
        : {
            titulo: tarea.titulo, idMateria: tarea.idMateria, estado: tarea.estado,
            fechaAsignada: tarea.fechaAsignada, fechaEntrega: tarea.fechaEntrega,
            prioridad: tarea.prioridad, dificultad: tarea.dificultad, descripcion: tarea.descripcion ?? "",
          }
    );
    setModal(tarea);
  }

  const cambiar = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));

  async function guardar() {
    if (!form.idMateria) return setErrorModal("Selecciona una materia");
    setGuardando(true);
    setErrorModal("");
    const { idMateria, ...datos } = form;
    try {
      if (t) await tareasApi.actualizar(idEstudiante, t.idMateria, t.idTarea, datos);
      else await tareasApi.crear(idEstudiante, Number(idMateria), datos);
      setModal(null);
      await cargar();
      await refrescarUsuario(); // los puntos pueden haber cambiado
    } catch (err) {
      setErrorModal(err.message); // p. ej. "fechaEntrega no puede ser anterior a fechaAsignada"
    } finally {
      setGuardando(false);
    }
  }

  async function marcarEntregada(x) {
    try {
      await tareasApi.actualizar(idEstudiante, x.idMateria, x.idTarea, { estado: "entregada" });
      await cargar();
      await refrescarUsuario();
    } catch (err) {
      setErrorPagina(err.message);
    }
  }

  async function confirmarEliminar() {
    try {
      await tareasApi.eliminar(idEstudiante, eliminar.idMateria, eliminar.idTarea);
      setEliminar(null);
      await cargar();
      await refrescarUsuario();
    } catch (err) {
      setErrorPagina(err.message);
      setEliminar(null);
    }
  }

  return (
    <>
      <PageHeader
        titulo="Tareas"
        descripcion={`${visibles.length} de ${tareas.length} tareas`}
        acciones={
          <Button icon="＋" onClick={() => abrir("nueva")} disabled={materias.length === 0}>
            Nueva tarea
          </Button>
        }
      />

      {errorPagina && <p className="field__message field__message--error">{errorPagina}</p>}
      {!cargando && materias.length === 0 && <p className="empty">Primero crea una materia para poder agregar tareas.</p>}

      <div className="filtros">
        <Input icon="🔍" placeholder="Buscar tarea..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        <Select placeholder="Todas las materias" options={OPC_MATERIAS} value={fMateria} onChange={(e) => setFMateria(e.target.value)} />
        <Select placeholder="Toda prioridad" options={OPC_PRIORIDAD} value={fPrioridad} onChange={(e) => setFPrioridad(e.target.value)} />
        <Select placeholder="Todo estado" options={OPC_ESTADO} value={fEstado} onChange={(e) => setFEstado(e.target.value)} />
      </div>

      <Card padding="none">
        {cargando && <p className="empty">Cargando tareas...</p>}
        {!cargando && visibles.length === 0 && <p className="empty">No hay tareas con esos filtros.</p>}
        {visibles.map((x) => {
          const urg = urgencia(x);
          const mat = materiaPorId(x.idMateria);
          return (
            <div key={x.idTarea} className={`tarea ${x.estado === "entregada" ? "tarea--hecha" : ""}`}>
              <div>
                <p className="tarea__title">{x.titulo}</p>
                <div className="tarea__meta">
                  <span className="tag"><span className="dot-color" style={{ "--c": colorMateria(x.idMateria) }} />{mat?.nombre}</span>
                  <span>📅 {formatearFecha(x.fechaEntrega)}</span>
                  {urg && <Badge variant={urg.variante} size="sm">{urg.texto}</Badge>}
                  <Badge variant={VARIANTE_PRIORIDAD[x.prioridad]} size="sm" dot>{mayuscula(x.prioridad)}</Badge>
                  <Badge variant={VARIANTE_ESTADO[x.estado]} size="sm">{mayuscula(x.estado)}</Badge>
                  <span>+{x.puntosRecompensa} pts</span>
                </div>
              </div>
              <div className="tarea__actions">
                {x.estado !== "entregada" && (
                  <Button size="sm" variant="secondary" onClick={() => marcarEntregada(x)}>Entregar</Button>
                )}
                <Button size="sm" variant="ghost" onClick={() => abrir(x)}>Editar</Button>
                <Button size="sm" variant="ghost" onClick={() => setEliminar(x)}>🗑️</Button>
              </div>
            </div>
          );
        })}
      </Card>

      <Modal
        open={Boolean(modal)}
        onClose={() => setModal(null)}
        title={t ? "Editar tarea" : "Nueva tarea"}
        footer={
          <>
            <Button variant="ghost" onClick={() => setModal(null)}>Cancelar</Button>
            <Button onClick={guardar} disabled={guardando}>{t ? "Guardar cambios" : "Agregar tarea"}</Button>
          </>
        }
      >
        <div className="form-grid">
          <Input className="full" label="Título" placeholder="Ej: Proyecto final" value={form.titulo} onChange={cambiar("titulo")} />
          <Select label="Materia" placeholder="Selecciona" options={OPC_MATERIAS} value={form.idMateria} onChange={cambiar("idMateria")} disabled={Boolean(t)} />
          <Select label="Estado" options={OPC_ESTADO} value={form.estado} onChange={cambiar("estado")} />
          <Input label="Fecha asignada" type="date" value={form.fechaAsignada} onChange={cambiar("fechaAsignada")} />
          <Input label="Fecha de entrega" type="date" value={form.fechaEntrega} onChange={cambiar("fechaEntrega")} />
          <Select label="Prioridad" options={OPC_PRIORIDAD} value={form.prioridad} onChange={cambiar("prioridad")} />
          <Select label="Dificultad" options={OPC_DIFICULTAD} value={form.dificultad} onChange={cambiar("dificultad")} hint="Los puntos dependen de la dificultad" />
          <Input className="full" as="textarea" label="Descripción" value={form.descripcion} onChange={cambiar("descripcion")} error={errorModal} />
        </div>
      </Modal>

      <Modal
        open={Boolean(eliminar)}
        onClose={() => setEliminar(null)}
        title="Eliminar tarea"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setEliminar(null)}>Cancelar</Button>
            <Button variant="danger" onClick={confirmarEliminar}>Eliminar</Button>
          </>
        }
      >
        <p>¿Seguro que quieres eliminar <strong>{eliminar?.titulo}</strong>?</p>
      </Modal>
    </>
  );
}

export default Tareas;