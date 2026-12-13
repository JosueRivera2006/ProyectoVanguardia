import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import AuthLayout from "../components/layout/AuthLayout";
import { Button, Input } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { intentarLoginAdmin } from "../lib/adminApi";

function Registro() {
  const navigate = useNavigate();
  const { usuario, registrar } = useAuth();
  const [form, setForm] = useState({ nombre: "", correo: "", password: "", confirmar: "" });
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  if (usuario) return <Navigate to="/dashboard" replace />;

  const cambiar = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));

  async function enviar(e) {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirmar) return setError("Las contraseñas no coinciden");
    setCargando(true);
    try {
      const resultado = await registrar(form.nombre.trim(), form.correo.trim(), form.password);
      if (resultado?.esAdmin) {
        if (!(await intentarLoginAdmin(form.correo.trim(), form.password))) {
          throw new Error("Cuenta de administrador creada, pero no se pudo iniciar sesión");
        }
        navigate("/admin/resumen", { replace: true });
        return;
      }
      navigate("/dashboard");
    } catch (err) {
      setError(err.message); // p. ej. "El correo ya está registrado" (409)
    } finally {
      setCargando(false);
    }
  }

  return (
    <AuthLayout
      titulo="Crea tu cuenta"
      descripcion="Empieza a organizar tus estudios y ganar recompensas."
      pie={<>¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></>}
    >
      <form onSubmit={enviar}>
        <Input label="Nombre completo" placeholder="Tu nombre" required value={form.nombre} onChange={cambiar("nombre")} />
        <Input label="Correo" type="email" placeholder="tucorreo@ejemplo.com" required value={form.correo} onChange={cambiar("correo")} />
        <Input label="Contraseña" type="password" placeholder="Mínimo 8 caracteres" minLength={8} required value={form.password} onChange={cambiar("password")} />
        <Input label="Confirmar contraseña" type="password" placeholder="Repite tu contraseña" required value={form.confirmar} onChange={cambiar("confirmar")} error={error} />
        <Button type="submit" size="lg" fullWidth disabled={cargando}>
          {cargando ? "Creando cuenta..." : "Crear cuenta"}
        </Button>
      </form>
    </AuthLayout>
  );
}

export default Registro;