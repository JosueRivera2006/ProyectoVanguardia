
// "puntos" = puntos necesarios. Nivel 1: 0 | 2: 300 | 3: 600 | 4: 900 | 5: 1200 | 6: 1500
export const DISENOS = {
  disenoFondo: {
    titulo: "Fondo del perfil",
    prefijo: "fondo",
    opciones: [
      { id: "base", nombre: "Original", puntos: 0 },
      { id: "lavanda", nombre: "Lavanda", puntos: 0 },
      { id: "cielo", nombre: "Cielo", puntos: 150 },
      { id: "cuaderno", nombre: "Cuaderno", puntos: 500 },
      { id: "aurora", nombre: "Aurora", puntos: 1200 },
    ],
  },
  disenoMarco: {
    titulo: "Marco",
    prefijo: "marco",
    opciones: [
      { id: "base", nombre: "Sin marco", puntos: 0 },
      { id: "tinta", nombre: "Tinta negra", puntos: 300 },
      { id: "dorado", nombre: "Dorado", puntos: 900 },
      { id: "arcoiris", nombre: "Arcoíris", puntos: 1500 },
    ],
  },
  disenoTema: {
    titulo: "Tema del dashboard",
    prefijo: "tema",
    opciones: [
      { id: "base", nombre: "Claro", puntos: 0 },
      { id: "noche", nombre: "Biblioteca de noche", puntos: 750 },
      { id: "pizarron", nombre: "Pizarrón", puntos: 1050 },
      { id: "neon", nombre: "Arcade neón", puntos: 1700 },
    ],
  },
};

export function clasesPerfil(e) {
  return `personalizable fondo-${e?.disenoFondo ?? "base"} marco-${e?.disenoMarco ?? "base"}`;
}