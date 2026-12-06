import { Link } from "react-router-dom";
import PageHeader from "../components/layout/PageHeader";
import { Card, Button } from "../components/ui";

function NoEncontrada() {
  return (
    <>
      <PageHeader titulo="Página no encontrada" descripcion="La ruta que buscas no existe." />
      <Card>
        <Link to="/dashboard"><Button>Volver al inicio</Button></Link>
      </Card>
    </>
  );
}

export default NoEncontrada;