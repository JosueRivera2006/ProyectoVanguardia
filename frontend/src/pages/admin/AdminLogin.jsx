import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Card, Button, Input } from "../../components/ui";
import { useAdminAuth } from "../../context/AdminAuthContext";

function AdminLogin() {
  const { admin, login } = useAdminAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ correo: "", password: "" });
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  if (admin) return <Navigate to="/admin/resumen" replace />;

  async function enviar(e) {
    e.preventDefault();
    setError("");
    setEnviando(true);
    try {
      await login(form.correo, form.password);
      navigate("/admin/resumen", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="admin-login">
      <Card title="Acceso de administrador" subtitle="Solo personal autorizado">
        <form onSubmit={enviar} className="stack">
          {error && <p className="field__message field__message--error">{error}</p>}
          <Input label="Correo" type="email" required value={form.correo} onChange={(e) => setForm({ ...form, correo: e.target.value })} />
          <Input label="Contraseña" type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <Button type="submit" disabled={enviando}>{enviando ? "Entrando..." : "Entrar"}</Button>
        </form>
      </Card>
    </div>
  );
}

export default AdminLogin;