import { useCallback, useEffect, useState } from "react";
import PageHeader from "../components/layout/PageHeader";
import { Card, Button, Badge, Input, Select, Modal } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { examenes as examenesApi, materias as materiasApi, sesiones as sesionesApi, tareas as tareasApi } from "../lib/api";
import { HOY, formatearFecha, formatearMinutos, minutosSesion } from "../utils/fechas";
import { colorMateria } from "../utils/color";

const VACIO = { nombre: "", codigo: "", UV: 4, duracion: "Semestral", descripcion: "" };

function Materias() {
  const { idEstudiante } = useAuth();
  const [lista, setLista] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorPagina, setErrorPagina] = useState("");
  const [modal, setModal] = useState(null); // null | "nueva" | materia
  const [eliminar, setEliminar] = useState(null);
  const [form, setForm] = useState(VACIO);
  const [errorModal, setErrorModal] = useState("");
  const [guardando, setGuardando] = useState(false);
  const m = modal && modal !== "nueva" ? modal : null;

  const cargar = useCallback(async () => {
    try {
      const [materias, sesiones] = await Promise.all([
        materiasApi.listar(idEstudiante),
        sesionesApi.listar(idEstudiante),
      ]);
      const detalle = await Promise.all(
        materias.map(async (mat) => {
          const [tareas, examenes] = await Promise.all([
            tareasApi.listar(idEstudiante, mat.idMateria),
            examenesApi.listar(idEstudiante, mat.idMateria),
          ]);
          const proximoExamen = examenes
            .map((e) => e.fechaExamen.slice(0, 10))
            .filter((f) => f >= HOY)
            .sort()[0];
          return {
            ...mat,
            pendientes: tareas.filter((t) => t.estado !== "entregada").length,
            proximoExamen,
            minutos: sesiones.filter((s) => s.idMateria === mat.idMateria).reduce((t, s) => t + minutosSesion(s), 0),
          };
        })
      );
      setLista(detalle);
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

  function abrir(materia) {
    setErrorModal("");
    setForm(
      materia === "nueva"
        ? VACIO
        : { nombre: materia.nombre, codigo: materia.codigo, UV: materia.UV, duracion: materia.duracion, descripcion: materia.descripcion ?? "" }
    );
    setModal(materia);
  }

  const cambiar = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));

  async function guardar() {
    setGuardando(true);
    setErrorModal("");
    const datos = {
      nombre: form.nombre,
      codigo: form.codigo,
      descripcion: form.descripcion,
      UV: Number(form.UV),
      duracion: form.duracion,
    };
    try {
      if (m) await materiasApi.actualizar(idEstudiante, m.idMateria, datos);
      else await materiasApi.crear(idEstudiante, datos);
      setModal(null);
      await cargar();
    } catch (err) {
      setErrorModal(err.message); // 400 validación, 409 "La materia ya existe"
    } finally {
      setGuardando(false);
    }
  }

  async function confirmarEliminar() {
    try {
      await materiasApi.eliminar(idEstudiante, eliminar.idMateria);
      setEliminar(null);
      await cargar();
    } catch (err) {
      setErrorPagina(err.message);
      setEliminar(null);
    }
  }

  return (
    <>
      <PageHeader
        titulo="Mis materias"
        descripcion="Organiza las materias de tu ciclo."
        acciones={<Button icon="＋" onClick={() => abrir("nueva")}>Agregar materia</Button>}
      />

      {errorPagina && <p className="field__message field__message--error">{errorPagina}</p>}
      {cargando && <p className="empty">Cargando materias...</p>}
      {!cargando && lista.length === 0 && <p className="empty">Aún no tienes materias. ¡Agrega la primera!</p>}

      <div className="materias-grid">
        {lista.map((mat) => (
          <Card key={mat.idMateria} className="materia" style={{ "--c": colorMateria(mat.idMateria) }} interactive>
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
              <div><span>Tareas pendientes</span><strong>{mat.pendientes}</strong></div>
              <div><span>Próximo examen</span><strong>{mat.proximoExamen ? formatearFecha(mat.proximoExamen) : "—"}</strong></div>
              <div><span>Tiempo dedicado</span><strong>{formatearMinutos(mat.minutos)}</strong></div>
            </div>
            <div className="materia__actions">
              <Button size="sm" variant="secondary" onClick={() => abrir(mat)}>Editar</Button>
              <Button size="sm" variant="danger" onClick={() => setEliminar(mat)}>Eliminar</Button>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        open={Boolean(modal)}
        onClose={() => setModal(null)}
        title={m ? "Editar materia" : "Nueva materia"}
        footer={
          <>
            <Button variant="ghost" onClick={() => setModal(null)}>Cancelar</Button>
            <Button onClick={guardar} disabled={guardando}>{m ? "Guardar cambios" : "Agregar materia"}</Button>
          </>
        }
      >
        <div className="form-grid">
          <Input className="full" label="Nombre" placeholder="Ej: Programación III" value={form.nombre} onChange={cambiar("nombre")} />
          <Input label="Código" placeholder="IS-301" value={form.codigo} onChange={cambiar("codigo")} />
          <Input label="Unidades valorativas (UV)" type="number" min="1" value={form.UV} onChange={cambiar("UV")} />
          <Select
            label="Duración"
            value={form.duracion}
            onChange={cambiar("duracion")}
            options={[{ value: "Semestral", label: "Semestral" }, { value: "Trimestral", label: "Trimestral" }]}
          />
          <Input className="full" as="textarea" label="Descripción" value={form.descripcion} onChange={cambiar("descripcion")} error={errorModal} />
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
            <Button variant="danger" onClick={confirmarEliminar}>Eliminar</Button>
          </>
        }
      >
        <p>¿Seguro que quieres eliminar <strong>{eliminar?.nombre}</strong>? También se borrarán sus tareas, exámenes y sesiones.</p>
      </Modal>
    </>
  );
}

export default Materias;