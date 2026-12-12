import { useEffect, useState } from "react";
import PageHeader from "../../components/layout/PageHeader";
import { Card } from "../../components/ui";
import { adminApi } from "../../lib/adminApi";

const TARJETAS = [
  ["estudiantes", "🎓 Estudiantes"],
  ["administradores", "🛡️ Administradores"],
  ["desafios", "🏆 Desafíos"],
  ["insignias", "🏅 Insignias"],
  ["sesiones", "⏱️ Sesiones registradas"],
];

function AdminResumen() {
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminApi.resumen().then(setDatos).catch((err) => setError(err.message));
  }, []);

  return (
    <>
      <PageHeader titulo="Resumen" descripcion="Vista general de la plataforma." />
      {error && <p className="field__message field__message--error">{error}</p>}
      {!datos && !error && <p className="empty">Cargando...</p>}
      {datos && (
        <div className="stat-cards">
          {TARJETAS.map(([clave, etiqueta]) => (
            <Card key={clave} className="stat-card">
              <span className="stat-card__label">{etiqueta}</span>
              <span className="stat-card__value">{datos[clave]}</span>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}

export default AdminResumen;