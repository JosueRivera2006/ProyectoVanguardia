import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/layout/AuthLayout";
import { Button, Input } from "../components/ui";

function Registro() {
  const navigate = useNavigate();

  return (
    <AuthLayout
      titulo="Crea tu cuenta"
      descripcion="Empieza a organizar tus estudios y ganar recompensas."
      pie={<>¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></>}
    >
      <form onSubmit={(e) => { e.preventDefault(); navigate("/dashboard"); }}>
        <Input label="Nombre completo" placeholder="Tu nombre" required />
        <Input label="Correo" type="email" placeholder="tucorreo@ejemplo.com" required />
        <Input label="Contraseña" type="password" placeholder="Mínimo 6 caracteres" required />
        <Input label="Confirmar contraseña" type="password" placeholder="Repite tu contraseña" required />
        <Button type="submit" size="lg" fullWidth>Crear cuenta</Button>
      </form>
    </AuthLayout>
  );
}

export default Registro;