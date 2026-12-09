import type { Estado, Sexo, Tamano } from "@/db/schema";

export const TAMANOS: Record<Tamano, string> = { chico: "Chico", mediano: "Mediano", grande: "Grande" };
export const SEXOS: Record<Sexo, string> = { macho: "Macho", hembra: "Hembra", no_se: "No sé" };
export const ESTADOS: Record<Estado, string> = {
  buscando: "Buscando a su familia",
  reunido: "¡Ya volvió a casa!",
};

const BARRIOS_CABA = [
  "Agronomía", "Almagro", "Balvanera", "Barracas", "Belgrano", "Boedo", "Caballito", "Chacarita",
  "Coghlan", "Colegiales", "Constitución", "Flores", "Floresta", "La Boca", "La Paternal", "Liniers",
  "Mataderos", "Monte Castro", "Montserrat", "Nueva Pompeya", "Núñez", "Palermo", "Parque Avellaneda",
  "Parque Chacabuco", "Parque Chas", "Parque Patricios", "Puerto Madero", "Recoleta", "Retiro",
  "Saavedra", "San Cristóbal", "San Nicolás", "San Telmo", "Vélez Sarsfield", "Versalles",
  "Villa Crespo", "Villa del Parque", "Villa Devoto", "Villa General Mitre", "Villa Lugano",
  "Villa Luro", "Villa Ortúzar", "Villa Pueyrredón", "Villa Real", "Villa Riachuelo",
  "Villa Santa Rita", "Villa Soldati", "Villa Urquiza",
];

const LOCALIDADES_GBA = [
  "Avellaneda", "Banfield", "Bernal", "Berazategui", "Boulogne", "Caseros", "Castelar", "Escobar",
  "Ezeiza", "Florencio Varela", "Haedo", "Hurlingham", "Ituzaingó", "José C. Paz", "La Plata", "Lanús",
  "Lomas de Zamora", "Martínez", "Merlo", "Moreno", "Morón", "Olivos", "Pilar", "Pilar del Este",
  "Quilmes", "Ramos Mejía", "San Fernando", "San Isidro", "San Justo", "San Martín", "San Miguel",
  "Tigre", "Vicente López",
];

/** Sugerencias para el campo "Barrio o localidad". */
export const ZONAS = [
  ...BARRIOS_CABA.map((b) => `CABA, ${b}`),
  ...LOCALIDADES_GBA.map((l) => `Bs As, ${l}`),
];
