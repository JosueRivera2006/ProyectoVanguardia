import { useState } from "react";
import PageHeader from "../components/layout/PageHeader";
import { Card, Button, Badge, Input, Select, Modal } from "../components/ui";
import { tareas, materias } from "../datos_en_duro";
import { diasHasta, formatearFecha } from "../utils/fechas";
import { materiaPorId } from "../utils/datos";
import { VARIANTE_PRIORIDAD, VARIANTE_ESTADO, mayuscula } from "../utils/etiquetas";

const opciones = (valores) => valores.map((v) => ({ value: v, label: mayuscula(v) }));
const OPC_PRIORIDAD = opciones(["alta", "media", "baja"]);
const OPC_ESTADO = opciones(["pendiente", "en progreso", "completada"]);
const OPC_DIFICULTAD = opciones(["fácil", "media", "difícil"]);
const OPC_MATERIAS = materias.map((m) => ({ value: m.idMateria, label: m.nombre }));

function urgencia(t) {
  if (t.estado === "completada") return null;
  const d = diasHasta(t.fechaEntrega);
  if (d < 0) return { texto: "Vencida", variante: "danger" };
  if (d === 0) return { texto: "Vence hoy", variante: "danger" };
  if (d <= 2) return { texto: `Vence en ${d} d`, variante: "warning" };
  return null;
}

function Tareas() {
  const [busqueda, setBusqueda] = useState("");
  const [fMateria, setFMateria] = useState("");
  const [fPrioridad, setFPrioridad] = useState("");
  const [fEstado, setFEstado] = useState("");
  const [modal, setModal] = useState(null); // null | "nueva" | tarea
  const [eliminar, setEliminar] = useState(null);
  const t = modal && modal !== "nueva" ? modal : null;

  const visibles = tareas
    .filter(
      (x) =>
        x.titulo.toLowerCase().includes(busqueda.toLowerCase()) &&
        (!fMateria || x.idMateria === Number(fMateria)) &&
        (!fPrioridad || x.prioridad === fPrioridad) &&
        (!fEstado || x.estado === fEstado)
    )
    .sort((a, b) => a.fechaEntrega.localeCompare(b.fechaEntrega));

  return (
    <>
      <PageHeader
        titulo="Tareas"
        descripcion={`${visibles.length} de ${tareas.length} tareas`}
        acciones={<Button icon="＋" onClick={() => setModal("nueva")}>Nueva tarea</Button>}
      />

      <div className="filtros">
        <Input icon="🔍" placeholder="Buscar tarea..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        <Select placeholder="Todas las materias" options={OPC_MATERIAS} value={fMateria} onChange={(e) => setFMateria(e.target.value)} />
        <Select placeholder="Toda prioridad" options={OPC_PRIORIDAD} value={fPrioridad} onChange={(e) => setFPrioridad(e.target.value)} />
        <Select placeholder="Todo estado" options={OPC_ESTADO} value={fEstado} onChange={(e) => setFEstado(e.target.value)} />
      </div>

      <Card padding="none">
        {visibles.length === 0 && <p className="empty">No hay tareas con esos filtros.</p>}
        {visibles.map((x) => {
          const urg = urgencia(x);
          const mat = materiaPorId(x.idMateria);
          return (
            <div key={x.idTarea} className={`tarea ${x.estado === "completada" ? "tarea--hecha" : ""}`}>
              <div>
                <p className="tarea__title">{x.titulo}</p>
                <div className="tarea__meta">
                  <span className="tag"><span className="dot-color" style={{ "--c": mat.color }} />{mat.nombre}</span>
                  <span>📅 {formatearFecha(x.fechaEntrega)}</span>
                  {urg && <Badge variant={urg.variante} size="sm">{urg.texto}</Badge>}
                  <Badge variant={VARIANTE_PRIORIDAD[x.prioridad]} size="sm" dot>{mayuscula(x.prioridad)}</Badge>
                  <Badge variant={VARIANTE_ESTADO[x.estado]} size="sm">{mayuscula(x.estado)}</Badge>
                  <span>+{x.puntosRecompensa} pts</span>
                </div>
              </div>
              <div className="tarea__actions">
                <Button size="sm" variant="ghost" onClick={() => setModal(x)}>Editar</Button>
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
            <Button onClick={() => setModal(null)}>{t ? "Guardar cambios" : "Agregar tarea"}</Button>
          </>
        }
      >
        <div className="form-grid">
          <Input className="full" label="Título" placeholder="Ej: Proyecto final" defaultValue={t?.titulo} />
          <Select label="Materia" placeholder="Selecciona" options={OPC_MATERIAS} defaultValue={t?.idMateria} />
          <Select label="Estado" options={OPC_ESTADO} defaultValue={t?.estado ?? "pendiente"} />
          <Input label="Fecha asignada" type="date" defaultValue={t?.fechaAsignada} />
          <Input label="Fecha de entrega" type="date" defaultValue={t?.fechaEntrega} />
          <Select label="Prioridad" options={OPC_PRIORIDAD} defaultValue={t?.prioridad ?? "media"} />
          <Select label="Dificultad" options={OPC_DIFICULTAD} defaultValue={t?.dificultad ?? "media"} />
          <Input label="Puntos de recompensa" type="number" min="0" defaultValue={t?.puntosRecompensa ?? 30} />
          <Input className="full" as="textarea" label="Descripción" defaultValue={t?.descripcion} />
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
            <Button variant="danger" onClick={() => setEliminar(null)}>Eliminar</Button>
          </>
        }
      >
        <p>¿Seguro que quieres eliminar <strong>{eliminar?.titulo}</strong>?</p>
      </Modal>
    </>
  );
}

export default Tareas;