import "server-only";

import { headers } from "next/headers";

/**
 * Límite de envíos por IP (ventana deslizante en memoria).
 * Alcanza para un solo servidor; con varias instancias conviene usar Redis.
 */
const registros = new Map<string, number[]>();

export async function superaLimite(accion: string, maximo: number, ventanaMs: number): Promise<boolean> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
  const clave = `${accion}:${ip}`;
  const ahora = Date.now();
  const recientes = (registros.get(clave) ?? []).filter((t) => ahora - t < ventanaMs);
  if (recientes.length >= maximo) {
    registros.set(clave, recientes);
    return true;
  }
  recientes.push(ahora);
  registros.set(clave, recientes);
  return false;
}
