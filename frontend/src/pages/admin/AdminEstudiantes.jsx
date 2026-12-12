import { useCallback, useEffect, useMemo, useState } from "react";
import PageHeader from "../../components/layout/PageHeader";
import { Card, Button, Badge, Input } from "../../components/ui";
import { adminApi } from "../../lib/adminApi";

const VACIO = { nombre: "", correo: "", password: "" };

function AdminEstudiantes() {
  const [lista, setLista] = useState([]);
  const [form, setForm] = useState(VACIO);
  const [editando, setEditando] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [error, setError] = useState("");

  const cargar = useCallback(async () => {
    try {
      setLista(await adminApi.estudiantes.listar());
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const visibles = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return q ? lista.filter((e) => e.nombre.toLowerCase().includes(q) || e.correo.toLowerCase().includes(q)) : lista;
  }, [lista, busqueda]);

  function editar(e) {
    setEditando(e.idEstudiante);
    setForm({ nombre: e.nombre, correo: e.correo, password: "" });
    setError("");
  }

  function cancelar() {
    setEditando(null);
    setForm(VACIO);
  }

  async function guardar(ev) {
    ev.preventDefault();
    setError("");
    try {
      if (editando) await adminApi.estudiantes.actualizar(editando, form);
      else await adminApi.estudiantes.crear(form);
      cancelar();
      await cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  async function eliminar(e) {
    if (!window.confirm(`¿Eliminar a ${e.nombre}? Se borrarán también sus materias, sesiones y logros.`)) return;
    try {
      await adminApi.estudiantes.eliminar(e.idEstudiante);
      if (editando === e.idEstudiante) cancelar();
      await cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <PageHeader titulo="Estudiantes" descripcion="Crea cuentas para quienes aún no se registraron y administra las existentes." />
      {error && <p className="field__message field__message--error">{error}</p>}

      <div className="stack">
        <Card title={editando ? "Editar estudiante" : "Nuevo estudiante"}>
          <form onSubmit={guardar}>
            <div className="form-grid">
              <Input label="Nombre" placeholder="Nombre completo" autoComplete="off" required value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
+              <Input label="Correo" type="email" placeholder="correo@ejemplo.com" autoComplete="off" required value={form.correo} onChange={(e) => setForm({ ...form, correo: e.target.value })} />
               <Input
                 label={editando ? "Nueva contraseña (opcional)" : "Contraseña (mín. 8)"}
                 type="password"
                 placeholder={editando ? "Déjala vacía para no cambiarla" : "••••••••"}
                 autoComplete="new-password"
                 required={!editando}
              />
              <Input
                label={editando ? "Nueva contraseña (opcional)" : "Contraseña (mín. 8)"}
                type="password"
                required={!editando}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>
            <div className="row" style={{ marginTop: "var(--space-5)", justifyContent: "flex-end" }}>
              {editando && <Button type="button" variant="secondary" onClick={cancelar}>Cancelar</Button>}
              <Button type="submit">{editando ? "Guardar cambios" : "Crear estudiante"}</Button>
            </div>
          </form>
        </Card>

        <Card title="Estudiantes registrados" action={<Badge variant="primary">{lista.length}</Badge>}>
          <Input label="Buscar" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
          <div className="tabla-wrap">
            <table className="tabla">
              <thead>
                <tr><th>Nombre</th><th>Correo</th><th>Puntos</th><th>Racha</th><th>Materias</th><th>Sesiones</th><th /></tr>
              </thead>
              <tbody>
                {visibles.map((e) => (
                  <tr key={e.idEstudiante}>
                    <td>{e.nombre}</td>
                    <td>{e.correo}</td>
                    <td>⭐ {e.totalPuntos}</td>
                    <td>🔥 {e.rachaActual}</td>
                    <td>{e.materias}</td>
                    <td>{e.sesiones}</td>
                    <td>
                      <div className="tabla__acciones">
                        <Button size="sm" variant="secondary" onClick={() => editar(e)}>Editar</Button>
                        <Button size="sm" variant="secondary" onClick={() => eliminar(e)}>Eliminar</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {visibles.length === 0 && <p className="empty">No hay estudiantes que mostrar.</p>}
          </div>
        </Card>
      </div>
    </>
  );
}

export default AdminEstudiantes;