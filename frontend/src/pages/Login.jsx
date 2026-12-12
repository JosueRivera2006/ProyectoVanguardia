import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/layout/AuthLayout";
import { Button, Input } from "../components/ui";
import { auth, guardarSesion } from "../lib/api";
import { intentarLoginAdmin } from "../lib/adminApi";

function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ correo: "", password: "" });
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setError("");
    setEnviando(true);
    try {
      // 1) Son credenciales de administrador
      if (await intentarLoginAdmin(form.correo, form.password)) {
        navigate("/admin/resumen", { replace: true });
        return;
      }
      // 2) Si no, login de estudiante
      const sesion = await auth.login(form.correo, form.password);
      guardarSesion(sesion);
      window.location.assign("/dashboard"); // recarga para que AuthContext lea la sesión guardada
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <AuthLayout
      titulo="Bienvenido de nuevo"
      descripcion="Inicia sesión para continuar con tu progreso."
      pie={<>¿No tienes cuenta? <Link to="/registro">Regístrate</Link></>}
    >
      <form onSubmit={enviar}>
        {error && <p className="field__message field__message--error">{error}</p>}
        <Input
          label="Correo"
          type="email"
          placeholder="tucorreo@ejemplo.com"
          required
          value={form.correo}
          onChange={(e) => setForm({ ...form, correo: e.target.value })}
        />
        <Input
          label="Contraseña"
          type="password"
          placeholder="••••••••"
          required
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        <Button type="submit" size="lg" fullWidth disabled={enviando}>
          {enviando ? "Entrando..." : "Iniciar sesión"}
        </Button>
      </form>
    </AuthLayout>
  );
}

export default Login;