import { useCallback, useEffect, useState } from "react";
import PageHeader from "../../components/layout/PageHeader";
import { Card, Button, Badge, Input } from "../../components/ui";
import { adminApi } from "../../lib/adminApi";

const VACIO = { nombre: "", descripcion: "", fechaInicio: "", fechaFin: "", puntosRecompensa: 0 };

function AdminDesafios() {
  const [lista, setLista] = useState([]);
  const [form, setForm] = useState(VACIO);
  const [editando, setEditando] = useState(null);
  const [error, setError] = useState("");

  const cargar = useCallback(async () => {
    try {
      setLista(await adminApi.desafios.listar());
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  function editar(d) {
    setEditando(d.idDesafio);
    setForm({
      nombre: d.nombre,
      descripcion: d.descripcion ?? "",
      fechaInicio: d.fechaInicio,
      fechaFin: d.fechaFin,
      puntosRecompensa: d.puntosRecompensa,
    });
    setError("");
  }

  function cancelar() {
    setEditando(null);
    setForm(VACIO);
  }

  async function guardar(ev) {
    ev.preventDefault();
    setError("");
    const datos = { ...form, puntosRecompensa: Number(form.puntosRecompensa) };
    try {
      if (editando) await adminApi.desafios.actualizar(editando, datos);
      else await adminApi.desafios.crear(datos);
      cancelar();
      await cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  async function eliminar(d) {
    if (!window.confirm(`¿Eliminar el desafío "${d.nombre}"? Se quitará a sus ${d.participantes} participantes.`)) return;
    try {
      await adminApi.desafios.eliminar(d.idDesafio);
      if (editando === d.idDesafio) cancelar();
      await cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <PageHeader titulo="Desafíos" descripcion="Crea y gestiona los desafíos de la plataforma." />
      {error && <p className="field__message field__message--error">{error}</p>}

      <div className="stack">
        <Card title={editando ? "Editar desafío" : "Nuevo desafío"}>
          <form onSubmit={guardar}>
            <div className="form-grid">
              <Input label="Nombre" required value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
              <Input label="Descripción" value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} />
              <Input label="Fecha de inicio" type="date" required value={form.fechaInicio} onChange={(e) => setForm({ ...form, fechaInicio: e.target.value })} />
              <Input label="Fecha de fin" type="date" required value={form.fechaFin} onChange={(e) => setForm({ ...form, fechaFin: e.target.value })} />
              <Input label="Puntos de recompensa" type="number" required value={form.puntosRecompensa} onChange={(e) => setForm({ ...form, puntosRecompensa: e.target.value })} />
            </div>
            <div className="row" style={{ marginTop: "var(--space-5)", justifyContent: "flex-end" }}>
              {editando && <Button type="button" variant="secondary" onClick={cancelar}>Cancelar</Button>}
              <Button type="submit">{editando ? "Guardar cambios" : "Crear desafío"}</Button>
            </div>
          </form>
        </Card>

        <Card title="Desafíos" action={<Badge variant="primary">{lista.length}</Badge>}>
          <div className="item-list">
            {lista.length === 0 && <p className="empty">Aún no hay desafíos.</p>}
            {lista.map((d) => (
              <div className="item" key={d.idDesafio}>
                <div>
                  <p className="item__title">{d.nombre}</p>
                  <p className="item__sub">{d.descripcion}</p>
                  <p className="item__sub">{d.fechaInicio} → {d.fechaFin} · {d.participantes} participantes</p>
                </div>
                <div className="row">
                  <Badge variant="warning" size="sm">+{d.puntosRecompensa} pts</Badge>
                  <Button size="sm" variant="secondary" onClick={() => editar(d)}>Editar</Button>
                  <Button size="sm" variant="secondary" onClick={() => eliminar(d)}>Eliminar</Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}

export default AdminDesafios;