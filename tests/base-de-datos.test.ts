import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { and, eq, ilike } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import * as schema from "@/db/schema";
import { hashCodigo } from "@/lib/codigos";
import { escaparLike, normalizar, textoDeBusqueda } from "@/lib/texto";

// PostgreSQL real (PGlite) en memoria: se aplican las mismas migraciones que en producción.
const cliente = new PGlite();
const db = drizzle({ client: cliente, schema, casing: "snake_case" });
const { perros } = schema;

const base = {
  lugar: "",
  dondeEsta: "En mi casa",
  tamano: "mediano" as const,
  collar: true,
  sociable: true,
  fechaEncontrado: "2025-05-21",
  foto: "foto.webp",
  contactoNombre: "Lucía",
  contactoTelefono: "1123456789",
  codigoHash: hashCodigo("ABC234"),
};

beforeAll(async () => {
  await migrate(db, { migrationsFolder: path.resolve(import.meta.dirname, "../drizzle") });
  const filas = [
    { zona: "CABA, Núñez", descripcion: "Caniche blanco muy mimoso." },
    { zona: "CABA, Villa Devoto", descripcion: "Perro marrón con collar rojo." },
    { zona: "Bs As, Pilar", descripcion: "Galgo blanco con manchas." },
  ];
  await db.insert(perros).values(filas.map((f) => ({ ...base, ...f, textoBusqueda: textoDeBusqueda(f) })));
});

afterAll(() => cliente.close());

const buscar = (texto: string) =>
  db.select({ zona: perros.zona }).from(perros).where(ilike(perros.textoBusqueda, `%${escaparLike(normalizar(texto))}%`));

describe("base de datos", () => {
  it("las migraciones crean las tablas con valores por defecto", async () => {
    const [perro] = await db.select().from(perros).limit(1);
    expect(perro.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(perro.estado).toBe("buscando");
    expect(perro.sexo).toBe("no_se");
    expect(perro.creadoEn).toBeInstanceOf(Date);
  });

  it("la búsqueda ignora acentos y mayúsculas", async () => {
    expect(await buscar("NUÑEZ")).toEqual([{ zona: "CABA, Núñez" }]);
    expect(await buscar("nunez")).toEqual([{ zona: "CABA, Núñez" }]);
    expect((await buscar("blanco")).length).toBe(2);
  });

  it("los comodines escritos por el usuario no rompen la búsqueda", async () => {
    expect(await buscar("%")).toEqual([]);
  });

  it("marcar como reunido cambia el estado", async () => {
    await db.update(perros).set({ estado: "reunido", reunidoEn: new Date() }).where(eq(perros.zona, "Bs As, Pilar"));
    const reunidos = await db
      .select({ zona: perros.zona })
      .from(perros)
      .where(and(eq(perros.estado, "reunido"), eq(perros.tamano, "mediano")));
    expect(reunidos).toEqual([{ zona: "Bs As, Pilar" }]);
  });

  it("rechaza estados que no existen en el enum", async () => {
    await expect(
      cliente.query(`update perros set estado = 'perdido' where zona = 'CABA, Núñez'`),
    ).rejects.toThrow();
  });
});
