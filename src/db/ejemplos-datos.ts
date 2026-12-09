import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { and, count, eq } from "drizzle-orm";
import { generarCodigo, hashCodigo } from "../lib/codigos";
import { guardarFoto } from "../lib/fotos";
import { textoDeBusqueda } from "../lib/texto";
import type { BaseDeDatos } from "./index";
import { perros, type PerroNuevo } from "./schema";

type Ejemplo = Omit<PerroNuevo, "foto" | "codigoHash" | "textoBusqueda"> & { archivo: string };

/**
 * Perros de ejemplo: los tres de la maqueta y otros con fotos de Wikimedia Commons
 * (licencias libres, ver src/lib/creditos-fotos.ts). Los teléfonos 11 0000-00xx son
 * ficticios a propósito: ese rango no está asignado a ninguna línea real.
 */
const EJEMPLOS: Ejemplo[] = [
  {
    archivo: "devoto.jpg",
    zona: "CABA, Villa Devoto",
    lugar: "Plaza Arenales",
    dondeEsta: "En mi casa, a dos cuadras de la plaza.",
    descripcion: "Perro mestizo color caramelo con pecho y patas blancas. Tamaño mediano, orejas caídas. Muy tranquilo.",
    tamano: "mediano",
    sexo: "macho",
    collar: true,
    sociable: true,
    fechaEncontrado: "2025-05-21",
    lat: -34.6036,
    lng: -58.513,
    contactoNombre: "Lucía",
    contactoTelefono: "1123456789",
  },
  {
    archivo: "pilar.jpg",
    zona: "Bs As, Pilar del Este",
    lugar: "Barrio San Ramiro",
    dondeEsta: "Se encuentra en los alrededores del barrio San Ramiro.",
    descripcion: "Galgo de color blanco con manchas marrones y negras.",
    tamano: "grande",
    sexo: "macho",
    collar: false,
    sociable: true,
    fechaEncontrado: "2025-02-11",
    lat: -34.4766,
    lng: -58.877,
    contactoNombre: "Mario",
    contactoTelefono: "1145939431",
  },
  {
    archivo: "palermo.jpg",
    zona: "CABA, Palermo",
    lugar: "Parque Tres de Febrero",
    dondeEsta: "La tengo en mi departamento en Palermo.",
    descripcion: "Cachorra negra con una mancha blanca en el pecho y collar rosa. Tamaño chico, muy juguetona.",
    tamano: "chico",
    sexo: "hembra",
    collar: true,
    sociable: true,
    fechaEncontrado: "2024-10-23",
    lat: -34.573,
    lng: -58.418,
    contactoNombre: "Joaquín",
    contactoTelefono: "1198765432",
  },
  {
    archivo: "caballito.jpg",
    zona: "CABA, Caballito",
    lugar: "Parque Centenario",
    dondeEsta: "Está en mi casa, a una cuadra del parque.",
    descripcion: "Perrita de pelo largo tricolor (negro, marrón y blanco), orejas paradas y cola peluda. Muy dulce, se deja agarrar.",
    tamano: "mediano",
    sexo: "hembra",
    collar: false,
    sociable: true,
    fechaEncontrado: "2026-12-07",
    lat: -34.6063,
    lng: -58.4357,
    contactoNombre: "Sofía",
    contactoTelefono: "1100000011",
  },
  {
    archivo: "ramos-mejia.jpg",
    zona: "Bs As, Ramos Mejía",
    lugar: "Estación Ramos Mejía",
    dondeEsta: "Sigue en la calle, cerca de la estación. Le dejamos agua y comida.",
    descripcion: "Perro chiquito color crema, pelo desprolijo y orejas caídas. Parece mayor y está un poco asustado.",
    tamano: "chico",
    sexo: "macho",
    collar: false,
    sociable: false,
    fechaEncontrado: "2026-12-05",
    lat: -34.6416,
    lng: -58.5658,
    contactoNombre: "Diego",
    contactoTelefono: "1100000012",
  },
  {
    archivo: "almagro.jpg",
    zona: "CABA, Almagro",
    lugar: "Plaza Almagro",
    dondeEsta: "Lo llevé a una veterinaria de Av. Corrientes: ahí lo están cuidando.",
    descripcion: "Mestizo atigrado, marrón con gris, hocico claro y orejas semicaídas. Está en muy buen estado, seguro tiene familia.",
    tamano: "mediano",
    sexo: "macho",
    collar: false,
    sociable: true,
    fechaEncontrado: "2026-12-03",
    lat: -34.6046,
    lng: -58.4209,
    contactoNombre: "Valentina",
    contactoTelefono: "1100000013",
  },
  {
    archivo: "tigre.jpg",
    zona: "Bs As, Tigre",
    lugar: "Paseo Victorica",
    dondeEsta: "Está en mi casa en Tigre centro.",
    descripcion: "Perra negra grande, tipo labrador, con collar rojo sin chapita. Muy juguetona, le encanta correr.",
    tamano: "grande",
    sexo: "hembra",
    collar: true,
    sociable: true,
    fechaEncontrado: "2026-11-29",
    lat: -34.4196,
    lng: -58.5806,
    contactoNombre: "Martín",
    contactoTelefono: "1100000014",
  },
  {
    archivo: "belgrano.jpg",
    zona: "CABA, Belgrano",
    lugar: "Barrancas de Belgrano",
    dondeEsta: "Lo tengo en mi departamento, cerca de las barrancas.",
    descripcion: "Perro gris de pelo duro, barba y cejas largas, parecido a un schnauzer. Recién bañado, seguro se escapó de su casa.",
    tamano: "chico",
    sexo: "macho",
    collar: false,
    sociable: true,
    fechaEncontrado: "2026-11-24",
    lat: -34.5617,
    lng: -58.4499,
    contactoNombre: "Camila",
    contactoTelefono: "1100000015",
  },
  {
    archivo: "quilmes.jpg",
    zona: "Bs As, Quilmes",
    lugar: "Costanera de Quilmes",
    dondeEsta: "Ya está con su familia.",
    descripcion: "Perro de pelo semilargo color arena, pecho claro y orejas paradas. Muy tranquilo.",
    tamano: "mediano",
    sexo: "macho",
    collar: true,
    sociable: true,
    fechaEncontrado: "2026-11-18",
    lat: -34.7076,
    lng: -58.2464,
    contactoNombre: "Florencia",
    contactoTelefono: "1100000016",
    estado: "reunido",
    reunidoEn: new Date("2026-11-21T18:00:00-03:00"),
  },
  {
    archivo: "la-plata.jpg",
    zona: "Bs As, La Plata",
    lugar: "Plaza Moreno",
    dondeEsta: "Sigue dando vueltas por la plaza. Los vecinos lo alimentan.",
    descripcion: "Mestizo color canela, orejas grandes y paradas, cola enroscada. Flaquito, se nota que hace días que está en la calle.",
    tamano: "mediano",
    sexo: "no_se",
    collar: false,
    sociable: true,
    fechaEncontrado: "2026-11-14",
    lat: -34.9214,
    lng: -57.9545,
    contactoNombre: "Nicolás",
    contactoTelefono: "1100000017",
  },
  {
    archivo: "mansilla.jpg",
    zona: "Bs As, General Mansilla",
    lugar: "Ruta 11, entrada al pueblo",
    dondeEsta: "Anda por la zona de la ruta. Intentamos acercarnos pero se escapa.",
    descripcion: "Perro alto y delgado color colorado, pelo corto. Camina bien pero no se deja tocar.",
    tamano: "grande",
    sexo: "macho",
    collar: false,
    sociable: false,
    fechaEncontrado: "2026-11-08",
    lat: -35.0814,
    lng: -57.7464,
    contactoNombre: "Rocío",
    contactoTelefono: "1100000018",
  },
  {
    archivo: "flores.jpg",
    zona: "CABA, Flores",
    lugar: "Plaza Flores",
    dondeEsta: "Ya volvió a su casa.",
    descripcion: "Cachorro color caramelo de unos 4 meses, muy inquieto, con correa azul.",
    tamano: "chico",
    sexo: "macho",
    collar: true,
    sociable: true,
    fechaEncontrado: "2026-10-30",
    lat: -34.6283,
    lng: -58.4637,
    contactoNombre: "Tomás",
    contactoTelefono: "1100000019",
    estado: "reunido",
    reunidoEn: new Date("2026-11-01T11:00:00-03:00"),
  },
];


/**
 * Identificador fijo para cada ejemplo, derivado del nombre de su foto. Así un ejemplo
 * tiene la misma dirección (/perro/<id>) y la misma foto en cualquier servidor, aunque
 * cada uno lo haya cargado por su cuenta (como pasa en el modo demostración).
 */
function idDeEjemplo(archivo: string): string {
  const h = createHash("sha1").update(`encontratuperro:ejemplo:${archivo}`).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

async function insertar(db: BaseDeDatos, { archivo, ...datos }: Ejemplo) {
  const carpeta = path.join(process.cwd(), "public", "img", "ejemplos");
  const nombre = `ejemplo-${path.parse(archivo).name}.webp`;
  const foto = await guardarFoto(await readFile(path.join(carpeta, archivo)), nombre);
  await db.insert(perros).values({
    ...datos,
    id: idDeEjemplo(archivo),
    foto,
    codigoHash: hashCodigo(generarCodigo()),
    textoBusqueda: textoDeBusqueda(datos),
    creadoEn: new Date(`${datos.fechaEncontrado}T12:00:00-03:00`),
  });
}

/** Al iniciar la app por primera vez: carga los ejemplos si la tabla está vacía. */
export async function cargarEjemplosSiHaceFalta(db: BaseDeDatos): Promise<number> {
  const [{ total }] = await db.select({ total: count() }).from(perros);
  if (total > 0) return 0;
  for (const ejemplo of EJEMPLOS) await insertar(db, ejemplo);
  return EJEMPLOS.length;
}

/** Para `npm run db:seed`: agrega los ejemplos que todavía no están en la base. */
export async function cargarEjemplosFaltantes(db: BaseDeDatos): Promise<number> {
  let cargados = 0;
  for (const ejemplo of EJEMPLOS) {
    const [existe] = await db
      .select({ id: perros.id })
      .from(perros)
      .where(and(eq(perros.zona, ejemplo.zona), eq(perros.contactoTelefono, ejemplo.contactoTelefono)))
      .limit(1);
    if (existe) continue;
    await insertar(db, ejemplo);
    cargados++;
  }
  return cargados;
}
