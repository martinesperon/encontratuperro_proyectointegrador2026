import "server-only";

import { mkdirSync } from "node:fs";
import path from "node:path";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { CARPETA_TEMPORAL, MODO_DEMO } from "@/lib/entorno";
import * as schema from "./schema";

export type BaseDeDatos = PgDatabase<PgQueryResultHKT, typeof schema>;

const CARPETA_MIGRACIONES = path.join(process.cwd(), "drizzle");

/**
 * Devuelve la conexión a la base de datos.
 *
 * - Con `DATABASE_URL` se conecta a un servidor PostgreSQL (producción, por ejemplo Neon).
 *   Las migraciones y los ejemplos se aplican antes del build (`npm run db:preparar`).
 * - Sin `DATABASE_URL` usa PGlite: PostgreSQL embebido que guarda los datos en
 *   `.data/pglite` (o en `/tmp` en el modo demostración de Vercel, ver lib/entorno.ts).
 *   Aplica las migraciones y carga los perros de ejemplo solo.
 */
export function obtenerDb(): Promise<BaseDeDatos> {
  const global = globalThis as typeof globalThis & { __db?: Promise<BaseDeDatos> };
  // Si la conexión falla, no se guarda la promesa rechazada: el próximo pedido reintenta.
  global.__db ??= crearConexion().catch((error: unknown) => {
    global.__db = undefined;
    throw error;
  });
  return global.__db;
}

async function crearConexion(): Promise<BaseDeDatos> {
  const url = process.env.DATABASE_URL;

  if (url) {
    const { default: postgres } = await import("postgres");
    const { drizzle } = await import("drizzle-orm/postgres-js");
    // En serverless cada instancia abre pocas conexiones y se apoya en el pooler del proveedor
    // (que no admite sentencias preparadas con nombre).
    const cliente = postgres(url, { max: 3, prepare: false, idle_timeout: 20 });
    return drizzle(cliente, { schema, casing: "snake_case" });
  }

  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");

  const directorio =
    process.env.PGLITE_DIR ?? (MODO_DEMO ? `${CARPETA_TEMPORAL}/pglite` : path.join(process.cwd(), ".data", "pglite"));
  if (directorio !== "memoria") mkdirSync(path.dirname(directorio), { recursive: true });
  const cliente = directorio === "memoria" ? new PGlite() : new PGlite(directorio);
  const db = drizzle({ client: cliente, schema, casing: "snake_case" });

  await migrate(db, { migrationsFolder: CARPETA_MIGRACIONES });
  if (directorio !== "memoria") {
    const { cargarEjemplosSiHaceFalta } = await import("./ejemplos-datos");
    await cargarEjemplosSiHaceFalta(db);
  }
  return db;
}
