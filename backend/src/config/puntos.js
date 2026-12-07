// Reglas de gamificación. Si se quiere ajustar el balance, se cambia aquí.

// Sesión de estudio: 1 punto cada 2 minutos (60 min = 30 puntos).
export const MINUTOS_POR_PUNTO = 2;

// Tareas: los puntos se calculan según la dificultad (el cliente no los define).
export const PUNTOS_TAREA = {
  facil: 20,
  media: 40,
  dificil: 60,
};

export const calcularPuntosSesion = (minutos) =>
  Math.round(minutos / MINUTOS_POR_PUNTO);