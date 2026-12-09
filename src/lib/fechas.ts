/** "2025-02-11" → "11/02/2025" (sin pasar por Date para evitar corrimientos de zona horaria). */
export function fechaCorta(iso: string): string {
  const [anio, mes, dia] = iso.slice(0, 10).split("-");
  return `${dia}/${mes}/${anio}`;
}

/** Fecha de hoy en Argentina como "AAAA-MM-DD". */
export function hoyEnArgentina(ahora = new Date()): string {
  return ahora.toLocaleDateString("en-CA", { timeZone: "America/Argentina/Buenos_Aires" });
}

/** "hoy", "ayer", "hace 5 días", "hace 3 meses", "hace 1 año"… */
export function tiempoDesde(iso: string, hoy = hoyEnArgentina()): string {
  const dias = Math.round((Date.parse(hoy) - Date.parse(iso.slice(0, 10))) / 86_400_000);
  if (dias <= 0) return "hoy";
  if (dias === 1) return "ayer";
  if (dias < 31) return `hace ${dias} días`;
  const meses = Math.floor(dias / 30);
  if (meses < 12) return meses === 1 ? "hace 1 mes" : `hace ${meses} meses`;
  const anios = Math.floor(dias / 365);
  return anios === 1 ? "hace 1 año" : `hace ${anios} años`;
}
