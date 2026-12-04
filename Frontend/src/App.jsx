import { useState } from "react";
import { Button, Card, Modal, ProgressBar, Badge, Input, Select } from "./components/ui";
import { materias } from "./datos_en_duro";

function App() {
  const [abierto, setAbierto] = useState(false);

  return (
    <div style={{ padding: "2rem", display: "grid", gap: "1.5rem", maxWidth: 720 }}>
      <h1>Galería de componentes</h1>

      <Card title="Botones" subtitle="Variantes y tamaños">
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <Button icon="＋" onClick={() => setAbierto(true)}>Agregar tarea</Button>
          <Button variant="secondary">Secundario</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Eliminar</Button>
          <Button size="sm">Pequeño</Button>
          <Button disabled>Deshabilitado</Button>
        </div>
      </Card>

      <Card title="Progreso" action={<Badge variant="primary">Nivel 4</Badge>}>
        <div style={{ display: "grid", gap: "1rem" }}>
          <ProgressBar label="Experiencia" value={1250} max={1500} showValue />
          <ProgressBar label="Meta semanal" value={6} max={10} variant="success" showValue />
          <ProgressBar value={40} max={100} variant="reward" size="lg" />
        </div>
      </Card>

      <Card title="Badges">
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          <Badge variant="danger" dot>Alta</Badge>
          <Badge variant="warning" dot>Media</Badge>
          <Badge variant="success" dot>Baja</Badge>
          <Badge variant="info">En progreso</Badge>
          <Badge variant="neutral">Pendiente</Badge>
        </div>
      </Card>

      <Card title="Mis materias (card interactiva)" padding="sm" interactive>
        {materias.map((m) => (
          <p key={m.idMateria} style={{ color: m.color, fontWeight: 600 }}>{m.nombre}</p>
        ))}
      </Card>

      <Modal
        open={abierto}
        onClose={() => setAbierto(false)}
        title="Nueva tarea"
        footer={
          <>
            <Button variant="ghost" onClick={() => setAbierto(false)}>Cancelar</Button>
            <Button onClick={() => setAbierto(false)}>Agregar tarea</Button>
          </>
        }
      >
        <div style={{ display: "grid", gap: "1rem" }}>
          <Input label="Título" placeholder="Ej: Proyecto final" />
          <Select
            label="Materia"
            placeholder="Selecciona una materia"
            options={materias.map((m) => ({ value: m.idMateria, label: m.nombre }))}
          />
          <Input label="Descripción" as="textarea" hint="Opcional" />
          <Input label="Campo con error" error="Este campo es obligatorio" />
        </div>
      </Modal>
    </div>
  );
}

export default App;