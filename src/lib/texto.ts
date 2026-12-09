/** Pasa a minúsculas y quita acentos: "Núñez" → "nunez". */
export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

/** Escapa los comodines de LIKE (% y _) para buscar el texto literal. */
export function escaparLike(texto: string): string {
  return texto.replace(/[\\%_]/g, (c) => `\\${c}`);
}

/** Texto normalizado que se guarda para buscar por zona, lugar o descripción. */
export function textoDeBusqueda(p: { zona: string; lugar?: string | null; descripcion: string }): string {
  return normalizar(`${p.zona} ${p.lugar ?? ""} ${p.descripcion}`);
}
