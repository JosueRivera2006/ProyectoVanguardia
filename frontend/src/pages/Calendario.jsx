import { useCallback, useEffect, useState } from "react";
import PageHeader from "../components/layout/PageHeader";
import { Card, Button, Input, Select, Modal } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { examenes as examenesApi, materias as materiasApi, sesiones as sesionesApi, tareas as tareasApi } from "../lib/api";
import { HOY, aFecha, aTexto, sumarDias, lunesDe, formatearFecha } from "../utils/fechas";
import { cx } from "../utils/cx";

const DIAS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const TIPOS = {
  tarea: { etiqueta: "Tarea asignada", color: "var(--evento-tarea)" },
  entrega: { etiqueta: "Entrega", color: "var(--evento-entrega)" },
  examen: { etiqueta: "Examen", color: "var(--evento-examen)" },
  sesion: { etiqueta: "Sesión de estudio", color: "var(--evento-sesion)" },
};

function celdasMes(ancla) {
  const d = aFecha(ancla);
  const primero = new Date(d.getFullYear(), d.getMonth(), 1);
  const inicio = sumarDias(aTexto(primero), -((primero.getDay() + 6) % 7));
  return Array.from({ length: 42 }, (_, i) => sumarDias(inicio, i));
}

const FORM_VACIO = { idMateria: "", titulo: "", fecha: HOY, descripcion: "" };

function Calendario() {
  const { idEstudiante } = useAuth();
  const [vista, setVista] = useState("mes");
  const [ancla, setAncla] = useState(HOY);
  const [datos, setDatos] = useState({ materias: [], tareas: [], examenes: [], sesiones: [] });
  const [error, setError] = useState("");

  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(FORM_VACIO);
  const [errorModal, setErrorModal] = useState("");
  const [guardando, setGuardando] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const [materias, sesiones] = await Promise.all([
        materiasApi.listar(idEstudiante),
        sesionesApi.listar(idEstudiante),
      ]);
      const porMateria = await Promise.all(
        materias.map(async (m) => {
          const [t, e] = await Promise.all([
            tareasApi.listar(idEstudiante, m.idMateria),
            examenesApi.listar(idEstudiante, m.idMateria),
          ]);
          return {
            tareas: t.map((x) => ({ ...x, idMateria: m.idMateria })),
            examenes: e.map((x) => ({ ...x, idMateria: m.idMateria, dia: x.fechaExamen.slice(0, 10) })),
          };
        })
      );
      setDatos({
        materias,
        sesiones,
        tareas: porMateria.flatMap((x) => x.tareas),
        examenes: porMateria.flatMap((x) => x.examenes),
      });
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }, [idEstudiante]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const nombreMateria = (id) => datos.materias.find((m) => m.idMateria === id)?.nombre ?? "";

  function eventosDe(fecha) {
    return [
      ...datos.tareas.filter((t) => t.fechaAsignada === fecha).map((t) => ({ tipo: "tarea", texto: t.titulo })),
      ...datos.tareas.filter((t) => t.fechaEntrega === fecha).map((t) => ({ tipo: "entrega", texto: `Entrega: ${t.titulo}` })),
      ...datos.examenes.filter((e) => e.dia === fecha).map((e) => ({ tipo: "examen", texto: e.titulo })),
      ...datos.sesiones
        .filter((s) => s.fecha === fecha)
        .map((s) => ({ tipo: "sesion", texto: `${s.horaInicio.slice(0, 5)} ${nombreMateria(s.idMateria)}` })),
    ];
  }

  const dias =
    vista === "mes"
      ? celdasMes(ancla)
      : Array.from({ length: 7 }, (_, i) => sumarDias(lunesDe(ancla), i));
  const mesActual = aFecha(ancla).getMonth();
  const titulo =
    vista === "mes"
      ? aFecha(ancla).toLocaleDateString("es-HN", { month: "long", year: "numeric" })
      : `${formatearFecha(dias[0])} – ${formatearFecha(dias[6])}`;

  const mover = (dir) => {
    if (vista === "mes") {
      const d = aFecha(ancla);
      d.setMonth(d.getMonth() + dir, 1);
      setAncla(aTexto(d));
    } else {
      setAncla(sumarDias(ancla, 7 * dir));
    }
  };

  function abrirExamen() {
    setErrorModal("");
    setForm({ ...FORM_VACIO, idMateria: datos.materias[0]?.idMateria ?? "" });
    setModal(true);
  }

  const cambiar = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));

  async function guardarExamen() {
    if (!form.idMateria) return setErrorModal("Selecciona una materia");
    setGuardando(true);
    setErrorModal("");
    try {
      await examenesApi.crear(idEstudiante, Number(form.idMateria), {
        titulo: form.titulo,
        descripcion: form.descripcion,
        fechaExamen: `${form.fecha}T12:00:00`, // mediodía, para evitar saltos de día por zona horaria
      });
      setModal(false);
      await cargar();
    } catch (err) {
      setErrorModal(err.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <>
      <PageHeader
        titulo="Calendario y exámenes"
        descripcion="Entregas, exámenes y sesiones en un solo lugar."
        acciones={<Button icon="＋" onClick={abrirExamen} disabled={datos.materias.length === 0}>Nuevo examen</Button>}
      />

      {error && <p className="field__message field__message--error">{error}</p>}

      <Card>
        <div className="cal-bar">
          <div className="cal-nav">
            <Button size="sm" variant="secondary" onClick={() => mover(-1)} aria-label="Anterior">‹</Button>
            <h3 className="cal-title">{titulo}</h3>
            <Button size="sm" variant="secondary" onClick={() => mover(1)} aria-label="Siguiente">›</Button>
            <Button size="sm" variant="ghost" onClick={() => setAncla(HOY)}>Hoy</Button>
          </div>
          <div className="seg">
            <button className={vista === "mes" ? "activo" : ""} onClick={() => setVista("mes")}>Mes</button>
            <button className={vista === "semana" ? "activo" : ""} onClick={() => setVista("semana")}>Semana</button>
          </div>
        </div>

        <div className="cal-legend">
          {Object.values(TIPOS).map((t) => (
            <span key={t.etiqueta}><span className="dot-color" style={{ "--c": t.color }} />{t.etiqueta}</span>
          ))}
        </div>

        <div className={`cal-grid cal-grid--${vista}`}>
          {vista === "mes" && DIAS.map((d) => <div key={d} className="cal-head">{d}</div>)}
          {dias.map((f, i) => {
            const eventos = eventosDe(f);
            const limite = vista === "mes" ? 3 : eventos.length;
            return (
              <div
                key={f}
                className={cx("cal-day", vista === "mes" && aFecha(f).getMonth() !== mesActual && "cal-day--fuera", f === HOY && "cal-day--hoy")}
              >
                <span className="cal-day__num">{vista === "semana" && `${DIAS[i]} `}{aFecha(f).getDate()}</span>
                <div className="cal-day__events">
                  {eventos.slice(0, limite).map((ev, k) => (
                    <span key={k} className="cal-chip" style={{ "--c": TIPOS[ev.tipo].color }} title={ev.texto}>{ev.texto}</span>
                  ))}
                  {eventos.length > limite && <span className="cal-more">+{eventos.length - limite} más</span>}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <Modal
        open={modal}
        onClose={() => setModal(false)}
        title="Nuevo examen"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModal(false)}>Cancelar</Button>
            <Button onClick={guardarExamen} disabled={guardando}>Agregar examen</Button>
          </>
        }
      >
        <div className="form-grid">
          <Input className="full" label="Título" placeholder="Ej: Parcial II" value={form.titulo} onChange={cambiar("titulo")} />
          <Select
            label="Materia"
            placeholder="Selecciona"
            options={datos.materias.map((m) => ({ value: m.idMateria, label: m.nombre }))}
            value={form.idMateria}
            onChange={cambiar("idMateria")}
          />
          <Input label="Fecha" type="date" value={form.fecha} onChange={cambiar("fecha")} />
          <Input className="full" as="textarea" label="Descripción" value={form.descripcion} onChange={cambiar("descripcion")} error={errorModal} />
        </div>
      </Modal>
    </>
  );
}

export default Calendario;