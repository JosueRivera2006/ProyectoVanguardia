const PALETA = ["#7c3aed", "#2563eb", "#059669", "#d97706", "#dc2626", "#db2777", "#0891b2", "#65a30d"];

// El backend no guarda color; se asigna uno fijo según el id de la materia.
export const colorMateria = (idMateria) => PALETA[Math.abs(idMateria) % PALETA.length];