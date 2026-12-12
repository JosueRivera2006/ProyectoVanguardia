// frontend/src/components/SelectorDiseno.jsx
import { DISENOS } from "../utils/personalizacion";

function SelectorDiseno({ puntos, perfil, onElegir }) {
  return Object.entries(DISENOS).map(([campo, { titulo, prefijo, opciones }]) => (
    <div key={campo}>
      <h3>{titulo}</h3>
      <div className="disenos">
        {opciones.map((o) => {
          const bloqueado = puntos < o.puntos;
          return (
            <button
              key={o.id}
              type="button"
              className={`diseno ${prefijo}-${o.id}`}
              aria-pressed={(perfil[campo] ?? "base") === o.id}
              disabled={bloqueado}
              onClick={() => onElegir(campo, o.id)}
            >
              {o.nombre}
              {bloqueado && <small>🔒 Faltan {o.puntos - puntos} pts</small>}
            </button>
          );
        })}
      </div>
    </div>
  ));
}

export default SelectorDiseno;