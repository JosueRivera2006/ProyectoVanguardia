import { useCallback, useEffect, useState } from "react";
import PageHeader from "../../components/layout/PageHeader";
import { Card, Button, Badge, Input } from "../../components/ui";
import { adminApi } from "../../lib/adminApi";

const VACIO = { nombre: "", descripcion: "", logo: "", puntosNecesarios: 0 };

function AdminInsignias() {
  const [lista, setLista] = useState([]);
  const [form, setForm] = useState(VACIO);
  const [editando, setEditando] = useState(null);
  const [error, setError] = useState("");

  const cargar = useCallback(async () => {
    try {
      setLista(await adminApi.insignias.listar());
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  function editar(i) {
    setEditando(i.idInsignia);
    setForm({ nombre: i.nombre, descripcion: i.descripcion, logo: i.logo, puntosNecesarios: i.puntosNecesarios });
    setError("");
  }

  function cancelar() {
    setEditando(null);
    setForm(VACIO);
  }

  async function guardar(ev) {
    ev.preventDefault();
    setError("");
    const datos = { ...form, puntosNecesarios: Number(form.puntosNecesarios) };
    try {
      if (editando) await adminApi.insignias.actualizar(editando, datos);
      else await adminApi.insignias.crear(datos);
      cancelar();
      await cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  async function eliminar(i) {
    if (!window.confirm(`¿Eliminar la insignia "${i.nombre}"? Se quitará a ${i.obtenidaPor} estudiantes que la tienen.`)) return;
    try {
      await adminApi.insignias.eliminar(i.idInsignia);
      if (editando === i.idInsignia) cancelar();
      await cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <PageHeader titulo="Insignias" descripcion="Define las insignias que los estudiantes pueden obtener." />
      {error && <p className="field__message field__message--error">{error}</p>}

      <div className="stack">
        <Card title={editando ? "Editar insignia" : "Nueva insignia"}>
          <form onSubmit={guardar}>
            <div className="form-grid">
              <Input label="Nombre" required value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
              <Input label="Descripción" required value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} />
              <Input label="Logo (emoji o URL)" required value={form.logo} onChange={(e) => setForm({ ...form, logo: e.target.value })} />
              <Input label="Puntos necesarios" type="number" required value={form.puntosNecesarios} onChange={(e) => setForm({ ...form, puntosNecesarios: e.target.value })} />
            </div>
            <div className="row" style={{ marginTop: "var(--space-5)", justifyContent: "flex-end" }}>
              {editando && <Button type="button" variant="secondary" onClick={cancelar}>Cancelar</Button>}
              <Button type="submit">{editando ? "Guardar cambios" : "Crear insignia"}</Button>
            </div>
          </form>
        </Card>

        <Card title="Insignias" action={<Badge variant="primary">{lista.length}</Badge>}>
          <div className="item-list">
            {lista.length === 0 && <p className="empty">Aún no hay insignias.</p>}
            {lista.map((i) => (
              <div className="item" key={i.idInsignia}>
                <div>
                  <p className="item__title">{i.logo} {i.nombre}</p>
                  <p className="item__sub">{i.descripcion}</p>
                  <p className="item__sub">{i.puntosNecesarios} pts · obtenida por {i.obtenidaPor}</p>
                </div>
                <div className="row">
                  <Button size="sm" variant="secondary" onClick={() => editar(i)}>Editar</Button>
                  <Button size="sm" variant="secondary" onClick={() => eliminar(i)}>Eliminar</Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}

export default AdminInsignias;