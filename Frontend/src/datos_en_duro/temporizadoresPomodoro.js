// Duraciones en minutos.
// el descanso largo va como configuración aparte.
export const configuracionPomodoro = {
  duracionEstudio: 25,
  duracionDescanso: 5,
  duracionDescansoLargo: 15,
  ciclosParaDescansoLargo: 4,
};

export const temporizadoresPomodoro = [
  { idTemporizador: 1, duracionEstudio: 25, duracionDescanso: 5, ciclosCompletados: 4, estado: "completado" },
  { idTemporizador: 2, duracionEstudio: 25, duracionDescanso: 5, ciclosCompletados: 1, estado: "finalizadoAntes" },
];