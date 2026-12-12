import { useCallback, useEffect, useState } from "react";
import PageHeader from "../../components/layout/PageHeader";
import { Card, Button, Badge, Input } from "../../components/ui";
import { adminApi } from "../../lib/adminApi";
import { useAdminAuth } from "../../context/AdminAuthContext";

const VACIO = { nombre: "", correo: "", password: "" };

function AdminAdministradores() {
  const { admin: yo } = useAdminAuth();
  const [lista, setLista] = useState([]);
  const [form, setForm] = useState(VACIO);
  const [error, setError] = useState("");

  const cargar = useCallback(async () => {
    try {
      setLista(await adminApi.administradores.listar());
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function crear(ev) {
    ev.preventDefault();
    setError("");
    try {
      await adminApi.administradores.crear(form);
      setForm(VACIO);
      await cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  async function eliminar(a) {
    if (!window.confirm(`¿Eliminar al administrador ${a.nombre}?`)) return;
    try {
      await adminApi.administradores.eliminar(a.idAdmin);
      await cargar();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <PageHeader titulo="Administradores" descripcion="Cuentas con acceso a este panel." />
      {error && <p className="field__message field__message--error">{error}</p>}

      <div className="stack">
        <Card title="Nuevo administrador">
          <form onSubmit={crear}>
            <div className="form-grid">
              <Input label="Nombre" placeholder="Nombre completo" autoComplete="off" required value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
              <Input label="Correo" type="email" placeholder="correo@ejemplo.com" autoComplete="off" required value={form.correo} onChange={(e) => setForm({ ...form, correo: e.target.value })} />
              <Input label="Contraseña (mín. 8)" type="password" placeholder="••••••••" autoComplete="new-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
            <div className="row" style={{ marginTop: "var(--space-5)", justifyContent: "flex-end" }}>
              <Button type="submit">Crear administrador</Button>
            </div>
          </form>
        </Card>

        <Card title="Administradores" action={<Badge variant="primary">{lista.length}</Badge>}>
          <div className="item-list">
            {lista.map((a) => (
              <div className="item" key={a.idAdmin}>
                <div>
                  <p className="item__title">
                    {a.nombre} {a.esPrincipal && <Badge variant="warning" size="sm">Principal</Badge>}
                    {a.idAdmin === yo.idAdmin && <Badge variant="neutral" size="sm">Tú</Badge>}
                  </p>
                  <p className="item__sub">{a.correo}</p>
                </div>
                <Button size="sm" variant="secondary" disabled={a.esPrincipal || a.idAdmin === yo.idAdmin} onClick={() => eliminar(a)}>
                  Eliminar
                </Button>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}

export default AdminAdministradores;