import "server-only";

import { and, asc, count, desc, eq, ilike, isNotNull, ne, type SQL } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { obtenerDb } from "@/db";
import { perros, type Perro } from "@/db/schema";
import { POR_PAGINA, type Filtros } from "./filtros";
import { escaparLike, normalizar } from "./texto";

/** Etiquetas de caché: se invalidan con updateTag() cuando cambian los datos. */
export const TAG_PERROS = "perros";
export const tagPerro = (id: string) => `perro:${id}`;

/** Columnas que se pueden mostrar (nunca el hash del código ni el texto de búsqueda). */
const columnasPublicas = {
  id: perros.id,
  zona: perros.zona,
  lugar: perros.lugar,
  dondeEsta: perros.dondeEsta,
  descripcion: perros.descripcion,
  tamano: perros.tamano,
  sexo: perros.sexo,
  collar: perros.collar,
  sociable: perros.sociable,
  fechaEncontrado: perros.fechaEncontrado,
  lat: perros.lat,
  lng: perros.lng,
  foto: perros.foto,
  contactoNombre: perros.contactoNombre,
  contactoTelefono: perros.contactoTelefono,
  estado: perros.estado,
  creadoEn: perros.creadoEn,
};

export type PerroPublico = Omit<Perro, "codigoHash" | "textoBusqueda" | "reunidoEn">;

export async function listarPerros(filtros: Filtros) {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG_PERROS);

  const condiciones: SQL[] = [];
  if (filtros.q) condiciones.push(ilike(perros.textoBusqueda, `%${escaparLike(normalizar(filtros.q))}%`));
  if (filtros.tamano) condiciones.push(eq(perros.tamano, filtros.tamano));
  if (filtros.collar !== null) condiciones.push(eq(perros.collar, filtros.collar));
  if (filtros.estado !== "todos") condiciones.push(eq(perros.estado, filtros.estado));
  const donde = condiciones.length ? and(...condiciones) : undefined;
  const orden = filtros.orden === "antiguos" ? asc : desc;

  const db = await obtenerDb();
  const [lista, [{ total }]] = await Promise.all([
    db
      .select(columnasPublicas)
      .from(perros)
      .where(donde)
      .orderBy(orden(perros.fechaEncontrado), orden(perros.creadoEn))
      .limit(POR_PAGINA)
      .offset((filtros.pagina - 1) * POR_PAGINA),
    db.select({ total: count() }).from(perros).where(donde),
  ]);
  return { perros: lista as PerroPublico[], total, paginas: Math.max(1, Math.ceil(total / POR_PAGINA)) };
}

export async function obtenerEstadisticas() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG_PERROS);

  const db = await obtenerDb();
  const filas = await db.select({ estado: perros.estado, total: count() }).from(perros).groupBy(perros.estado);
  const de = (estado: string) => filas.find((f) => f.estado === estado)?.total ?? 0;
  return { buscando: de("buscando"), reunidos: de("reunido") };
}

export async function obtenerPerro(id: string): Promise<PerroPublico | null> {
  "use cache";
  cacheLife("days");
  cacheTag(TAG_PERROS, tagPerro(id));

  const db = await obtenerDb();
  const [perro] = await db.select(columnasPublicas).from(perros).where(eq(perros.id, id)).limit(1);
  return (perro as PerroPublico | undefined) ?? null;
}

/** Otros perros que siguen buscando familia en la misma zona. */
export async function perrosCercanos(id: string, zona: string) {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG_PERROS);

  const barrio = normalizar(zona.split(",").at(-1) ?? zona);
  const db = await obtenerDb();
  const lista = await db
    .select(columnasPublicas)
    .from(perros)
    .where(and(ne(perros.id, id), eq(perros.estado, "buscando"), ilike(perros.textoBusqueda, `%${escaparLike(barrio)}%`)))
    .orderBy(desc(perros.fechaEncontrado))
    .limit(3);
  return lista as PerroPublico[];
}

/** Datos mínimos para el mapa: sin teléfonos ni nombres. */
export async function perrosParaMapa() {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG_PERROS);

  const db = await obtenerDb();
  const filas = await db
    .select({
      id: perros.id,
      zona: perros.zona,
      fechaEncontrado: perros.fechaEncontrado,
      lat: perros.lat,
      lng: perros.lng,
      foto: perros.foto,
      estado: perros.estado,
      tamano: perros.tamano,
    })
    .from(perros)
    .where(isNotNull(perros.lat))
    .orderBy(desc(perros.fechaEncontrado));
  return filas.map((f) => ({ ...f, lat: f.lat!, lng: f.lng! }));
}

export type PerroEnMapa = Awaited<ReturnType<typeof perrosParaMapa>>[number];

/** Para las acciones: incluye el hash del código. Nunca se cachea. */
export async function obtenerPerroParaGestion(id: string) {
  const db = await obtenerDb();
  const [perro] = await db
    .select({ id: perros.id, codigoHash: perros.codigoHash, foto: perros.foto, estado: perros.estado })
    .from(perros)
    .where(eq(perros.id, id))
    .limit(1);
  return perro ?? null;
}
