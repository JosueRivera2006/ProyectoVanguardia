export const PUNTOS_POR_NIVEL = 300;

export function calcularNivel(totalPuntos) {
  return {
    nivel: Math.floor(totalPuntos / PUNTOS_POR_NIVEL) + 1,
    puntosEnNivel: totalPuntos % PUNTOS_POR_NIVEL,
    puntosPorNivel: PUNTOS_POR_NIVEL,
  };
}