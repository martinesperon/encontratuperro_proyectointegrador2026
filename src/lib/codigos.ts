import { createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { MODO_DEMO } from "./entorno";

/** Sin letras ni números que se confunden (0/O, 1/I/L). */
const ALFABETO = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const LARGO_CODIGO = 6;

export function generarCodigo(): string {
  return Array.from({ length: LARGO_CODIGO }, () => ALFABETO[randomInt(ALFABETO.length)]).join("");
}

// En modo demostración los datos viven en la memoria/disco de cada instancia, así que
// una clave aleatoria por proceso es coherente con ellos.
let claveDemo: string | undefined;

/**
 * Si no se definió CODIGO_SECRETO pero hay una base PostgreSQL, la clave se deriva de la
 * contraseña de esa base: es secreta, solo la conoce el servidor y no cambia entre
 * despliegues (quien la tuviera ya podría modificar los datos directamente). Así el sitio
 * funciona en Vercel sin configurar nada más que la base.
 */
function claveDeLaBase(): string | undefined {
  const url = process.env.DATABASE_URL;
  if (!url) return undefined;
  try {
    const clave = decodeURIComponent(new URL(url).password);
    return clave ? createHmac("sha256", "encontratuperro:codigos").update(clave).digest("hex") : undefined;
  } catch {
    return undefined;
  }
}

function secreto(): string {
  const valor = process.env.CODIGO_SECRETO || claveDeLaBase();
  if (!valor && MODO_DEMO) return (claveDemo ??= randomBytes(32).toString("hex"));
  if (!valor && process.env.NODE_ENV === "production") {
    throw new Error("Falta la variable de entorno CODIGO_SECRETO (o una DATABASE_URL con contraseña).");
  }
  return valor ?? "clave-de-desarrollo";
}

export function normalizarCodigo(codigo: string): string {
  return codigo.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function hashCodigo(codigo: string): string {
  return createHmac("sha256", secreto()).update(normalizarCodigo(codigo)).digest("hex");
}

export function codigoValido(codigo: string, hashGuardado: string): boolean {
  const a = Buffer.from(hashCodigo(codigo), "hex");
  const b = Buffer.from(hashGuardado, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}
