/** Códigos de gestión guardados en el navegador de quien publicó cada perro. */
const CLAVE = "codigos-perros";

export function leerCodigoLocal(id: string): string {
  try {
    return (JSON.parse(localStorage.getItem(CLAVE) ?? "{}") as Record<string, string>)[id] ?? "";
  } catch {
    return "";
  }
}

export function guardarCodigoLocal(id: string, codigo: string): void {
  try {
    const codigos = JSON.parse(localStorage.getItem(CLAVE) ?? "{}") as Record<string, string>;
    localStorage.setItem(CLAVE, JSON.stringify({ ...codigos, [id]: codigo }));
  } catch {
    // Modo privado o almacenamiento lleno: el código igual se muestra en pantalla.
  }
}
