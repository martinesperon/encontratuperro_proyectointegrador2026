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

function secreto(): string {
  const valor = process.env.CODIGO_SECRETO;
  if (!valor && MODO_DEMO) return (claveDemo ??= randomBytes(32).toString("hex"));
  if (!valor && process.env.NODE_ENV === "production") {
    throw new Error("Falta la variable de entorno CODIGO_SECRETO.");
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
