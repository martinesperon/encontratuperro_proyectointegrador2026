/**
 * Modo demostración: el sitio corre en Vercel pero todavía no tiene una base de datos
 * externa configurada (`DATABASE_URL`). En ese caso usa PostgreSQL embebido (PGlite) y
 * guarda las fotos en el disco temporal del servidor (`/tmp`), carga los perros de
 * ejemplo y todo funciona; lo que se publique dura mientras viva esa instancia.
 * Al conectar Neon (base) y Vercel Blob (fotos) el sitio pasa solo a ser persistente.
 */
export const MODO_DEMO = Boolean(process.env.VERCEL) && !process.env.DATABASE_URL;

/** Carpeta temporal para el modo demostración (la única con escritura en Vercel). */
export const CARPETA_TEMPORAL = "/tmp/encontratuperro";
