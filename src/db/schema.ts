import { sql } from "drizzle-orm";
import {
  boolean,
  date,
  doublePrecision,
  index,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const tamanoEnum = pgEnum("tamano", ["chico", "mediano", "grande"]);
export const sexoEnum = pgEnum("sexo", ["macho", "hembra", "no_se"]);
export const estadoEnum = pgEnum("estado", ["buscando", "reunido"]);

/** Cada perro encontrado que se publica en el sitio. */
export const perros = pgTable(
  "perros",
  {
    id: uuid().primaryKey().defaultRandom(),
    zona: varchar({ length: 80 }).notNull(),
    lugar: varchar({ length: 160 }).notNull().default(""),
    dondeEsta: varchar({ length: 200 }).notNull(),
    descripcion: varchar({ length: 600 }).notNull(),
    tamano: tamanoEnum().notNull(),
    sexo: sexoEnum().notNull().default("no_se"),
    collar: boolean().notNull(),
    sociable: boolean().notNull(),
    fechaEncontrado: date({ mode: "string" }).notNull(),
    lat: doublePrecision(),
    lng: doublePrecision(),
    foto: varchar({ length: 120 }).notNull(),
    contactoNombre: varchar({ length: 60 }).notNull(),
    contactoTelefono: varchar({ length: 15 }).notNull(),
    estado: estadoEnum().notNull().default("buscando"),
    /** HMAC del código de gestión: nunca se guarda el código en texto plano. */
    codigoHash: varchar({ length: 64 }).notNull(),
    /** Zona, lugar y descripción en minúsculas y sin acentos, para buscar. */
    textoBusqueda: text().notNull(),
    creadoEn: timestamp({ withTimezone: true }).notNull().defaultNow(),
    reunidoEn: timestamp({ withTimezone: true }),
  },
  (t) => [
    index("perros_estado_fecha_idx").on(t.estado, t.fechaEncontrado.desc()),
    index("perros_ubicacion_idx").on(t.lat, t.lng).where(sql`${t.lat} is not null`),
  ],
);

/** Sugerencias que dejan los visitantes. */
export const sugerencias = pgTable("sugerencias", {
  id: uuid().primaryKey().defaultRandom(),
  mensaje: varchar({ length: 1000 }).notNull(),
  nombre: varchar({ length: 60 }).notNull().default(""),
  email: varchar({ length: 120 }).notNull().default(""),
  pagina: varchar({ length: 200 }).notNull().default(""),
  creadoEn: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

export type Perro = typeof perros.$inferSelect;
export type PerroNuevo = typeof perros.$inferInsert;
export type Tamano = (typeof tamanoEnum.enumValues)[number];
export type Sexo = (typeof sexoEnum.enumValues)[number];
export type Estado = (typeof estadoEnum.enumValues)[number];
