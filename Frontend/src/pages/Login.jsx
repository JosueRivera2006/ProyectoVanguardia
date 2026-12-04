import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/layout/AuthLayout";
import { Button, Input } from "../components/ui";

function Login() {
  const navigate = useNavigate();

  return (
    <AuthLayout
      titulo="Bienvenido de nuevo"
      descripcion="Inicia sesión para continuar con tu progreso."
      pie={<>¿No tienes cuenta? <Link to="/registro">Regístrate</Link></>}
    >
      <form onSubmit={(e) => { e.preventDefault(); navigate("/dashboard"); }}>
        <Input label="Correo" type="email" placeholder="tucorreo@ejemplo.com" required />
        <Input label="Contraseña" type="password" placeholder="••••••••" required />
        <Button type="submit" size="lg" fullWidth>Iniciar sesión</Button>
      </form>
    </AuthLayout>
  );
}

export default Login;