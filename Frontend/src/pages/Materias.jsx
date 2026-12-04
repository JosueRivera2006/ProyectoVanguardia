import { useState } from "react";
import PageHeader from "../components/layout/PageHeader";
import { Card, Button, Badge, Input, Select, Modal } from "../components/ui";
import { materias } from "../datos_en_duro";
import { tareasPendientes, proximoExamen, minutosPorMateria } from "../utils/datos";
import { formatearFecha, formatearMinutos } from "../utils/fechas";

function Materias() {
  const [modal, setModal] = useState(null); // null | "nueva" | materia
  const [eliminar, setEliminar] = useState(null);
  const m = modal && modal !== "nueva" ? modal : null;

  return (
    <>
      <PageHeader
        titulo="Mis materias"
        descripcion="Organiza las materias de tu ciclo."
        acciones={<Button icon="＋" onClick={() => setModal("nueva")}>Agregar materia</Button>}
      />

      <div className="materias-grid">
        {materias.map((mat) => {
          const examen = proximoExamen(mat.idMateria);
          return (
            <Card key={mat.idMateria} className="materia" style={{ "--c": mat.color }} interactive>
              <div className="materia__head">
                <div>
                  <h3>{mat.nombre}</h3>
                  <p className="materia__code">{mat.codigo}</p>
                </div>
                <Badge variant="primary" size="sm">{mat.UV} UV</Badge>
              </div>
              <p className="materia__desc">{mat.descripcion}</p>
              <div className="materia__stats">
                <div><span>Modalidad</span><strong>{mat.duracion}</strong></div>
                <div><span>Tareas pendientes</span><strong>{tareasPendientes(mat.idMateria).length}</strong></div>
                <div><span>Próximo examen</span><strong>{examen ? formatearFecha(examen.fechaExamen) : "—"}</strong></div>
                <div><span>Tiempo dedicado</span><strong>{formatearMinutos(minutosPorMateria(mat.idMateria))}</strong></div>
              </div>
              <div className="materia__actions">
                <Button size="sm" variant="secondary" onClick={() => setModal(mat)}>Editar</Button>
                <Button size="sm" variant="danger" onClick={() => setEliminar(mat)}>Eliminar</Button>
              </div>
            </Card>
          );
        })}
      </div>

      <Modal
        open={Boolean(modal)}
        onClose={() => setModal(null)}
        title={m ? "Editar materia" : "Nueva materia"}
        footer={
          <>
            <Button variant="ghost" onClick={() => setModal(null)}>Cancelar</Button>
            <Button onClick={() => setModal(null)}>{m ? "Guardar cambios" : "Agregar materia"}</Button>
          </>
        }
      >
        <div className="form-grid">
          <Input className="full" label="Nombre" placeholder="Ej: Programación III" defaultValue={m?.nombre} />
          <Input label="Código" placeholder="IS-301" defaultValue={m?.codigo} />
          <Input label="Unidades valorativas (UV)" type="number" min="1" defaultValue={m?.UV ?? 4} />
          <Select
            label="Duración"
            defaultValue={m?.duracion ?? "Semestral"}
            options={[{ value: "Semestral", label: "Semestral" }, { value: "Trimestral", label: "Trimestral" }]}
          />
          <Input label="Color" type="color" defaultValue={m?.color ?? "#7c3aed"} />
          <Input className="full" as="textarea" label="Descripción" defaultValue={m?.descripcion} />
        </div>
      </Modal>

      <Modal
        open={Boolean(eliminar)}
        onClose={() => setEliminar(null)}
        title="Eliminar materia"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setEliminar(null)}>Cancelar</Button>
            <Button variant="danger" onClick={() => setEliminar(null)}>Eliminar</Button>
          </>
        }
      >
        <p>¿Seguro que quieres eliminar <strong>{eliminar?.nombre}</strong>?</p>
      </Modal>
    </>
  );
}

export default Materias;