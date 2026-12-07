import { diasEntre, hoy } from '../lib/fechas.js';

// Calcula los nuevos valores de racha al registrar estudio en `fecha`.
// Devuelve los campos del estudiante a actualizar (vacío si no cambia nada).
export function calcularRacha(estudiante, fecha) {
  const ultima = estudiante.ultimaFechaEstudio;

  let rachaActual;
  if (!ultima) {
    rachaActual = 1;
  } else {
    const diferencia = diasEntre(ultima, fecha);
    if (diferencia <= 0) return {}; // mismo día o sesión de un día anterior
    rachaActual = diferencia === 1 ? estudiante.rachaActual + 1 : 1;
  }

  return {
    rachaActual,
    rachaMax: Math.max(estudiante.rachaMax, rachaActual),
    ultimaFechaEstudio: fecha,
  };
}

// La racha guardada solo se actualiza al estudiar: si ya pasó más de un día
// sin estudiar, la racha vigente es 0 aunque el valor guardado sea mayor.
export function rachaVigente(estudiante) {
  if (!estudiante.ultimaFechaEstudio) return 0;
  return diasEntre(estudiante.ultimaFechaEstudio, hoy()) > 1
    ? 0
    : estudiante.rachaActual;
}

// Suma (o resta) puntos de forma atómica y nunca deja el total por debajo de 0.
// `tx` es el cliente de una transacción de Prisma. Devuelve el nuevo total.
export async function sumarPuntos(tx, idEstudiante, delta) {
  if (delta === 0) {
    const { totalPuntos } = await tx.estudiante.findUniqueOrThrow({
      where: { idEstudiante },
      select: { totalPuntos: true },
    });
    return totalPuntos;
  }

  const { totalPuntos } = await tx.estudiante.update({
    where: { idEstudiante },
    data: { totalPuntos: { increment: delta } },
    select: { totalPuntos: true },
  });

  if (totalPuntos < 0) {
    await tx.estudiante.update({
      where: { idEstudiante },
      data: { totalPuntos: 0 },
    });
    return 0;
  }
  return totalPuntos;
}

// Otorga las insignias cuyo umbral de puntos ya se alcanzó y que aún no se tienen.
// Una insignia, una vez ganada, no se pierde aunque bajen los puntos.
export async function otorgarInsignias(tx, idEstudiante, totalPuntos) {
  const nuevas = await tx.insignia.findMany({
    where: {
      puntosNecesarios: { lte: totalPuntos },
      estudiantes: { none: { idEstudiante } },
    },
    orderBy: { puntosNecesarios: 'asc' },
  });

  if (nuevas.length > 0) {
    await tx.estudianteInsignia.createMany({
      data: nuevas.map((i) => ({ idEstudiante, idInsignia: i.idInsignia })),
      skipDuplicates: true,
    });
  }
  return nuevas;
}

// Aplica un cambio de puntos y revisa insignias. Devuelve el resumen que se
// incluye en las respuestas como `recompensa`.
export async function aplicarPuntos(tx, idEstudiante, delta) {
  const totalPuntos = await sumarPuntos(tx, idEstudiante, delta);
  const nuevas = delta > 0 ? await otorgarInsignias(tx, idEstudiante, totalPuntos) : [];
  return { puntos: delta, totalPuntos, insigniasNuevas: nuevas };
}