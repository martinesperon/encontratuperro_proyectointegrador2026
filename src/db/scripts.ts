/**
 * Conexión para los scripts de línea de comandos (migrar y cargar ejemplos).
 * No usa "server-only" porque corre fuera de Next.js.
 */
import { mkdirSync } from "node:fs";
import path from "node:path";
import * as schema from "./schema";
import type { BaseDeDatos } from "./index";

export const CARPETA_MIGRACIONES = path.join(process.cwd(), "drizzle");

export async function conectarParaScript(): Promise<{ db: BaseDeDatos; migrar: () => Promise<void>; cerrar: () => Promise<void> }> {
  // Para migrar conviene la conexión directa (sin pooler) si el proveedor la ofrece.
  const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  if (url) {
    const { default: postgres } = await import("postgres");
    const { drizzle } = await import("drizzle-orm/postgres-js");
    const { migrate } = await import("drizzle-orm/postgres-js/migrator");
    const cliente = postgres(url, { max: 1, prepare: false });
    const db = drizzle(cliente, { schema, casing: "snake_case" });
    return { db, migrar: () => migrate(db, { migrationsFolder: CARPETA_MIGRACIONES }), cerrar: () => cliente.end() };
  }

  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  const directorio = process.env.PGLITE_DIR ?? path.join(process.cwd(), ".data", "pglite");
  mkdirSync(path.dirname(directorio), { recursive: true });
  const cliente = new PGlite(directorio);
  const db = drizzle({ client: cliente, schema, casing: "snake_case" });
  return { db, migrar: () => migrate(db, { migrationsFolder: CARPETA_MIGRACIONES }), cerrar: () => cliente.close() };
}
