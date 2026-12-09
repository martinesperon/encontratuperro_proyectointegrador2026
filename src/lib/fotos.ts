import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { CARPETA_TEMPORAL, MODO_DEMO } from "./entorno";

/**
 * Almacenamiento de las fotos.
 *
 * - En Vercel (o con `BLOB_READ_WRITE_TOKEN`) se guardan en **Vercel Blob**, en un
 *   almacén privado: los servidores de Vercel son efímeros y no conservan archivos.
 * - Si no, se guardan en disco: `.data/fotos` en desarrollo, `/tmp` en el modo demostración.
 *
 * En los dos casos se sirven desde `/fotos/<nombre>.webp` (ver `app/fotos/[archivo]/route.ts`).
 */
const USAR_BLOB = Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
const CARPETA_BLOB = "fotos";

// Carpeta de datos (no es código): se excluye del rastreo de archivos del build.
export const DIRECTORIO_FOTOS = path.resolve(
  /*turbopackIgnore: true*/ process.env.DIRECTORIO_FOTOS ??
    (MODO_DEMO ? `${CARPETA_TEMPORAL}/fotos` : path.join(process.cwd(), ".data", "fotos")),
);

const NOMBRE_VALIDO = /^[a-z0-9-]+\.webp$/;

export class FotoInvalidaError extends Error {}

/**
 * Valida la imagen, la endereza según su EXIF, la achica a 1600 px y la guarda
 * en WebP. Al recodificarla se descartan los metadatos (por ejemplo, el GPS del celular).
 * Devuelve el nombre del archivo guardado: un UUID nuevo, o `nombreFijo` si se indica
 * (los perros de ejemplo usan nombres fijos, iguales en todos los servidores).
 */
export async function guardarFoto(entrada: Buffer | ArrayBuffer, nombreFijo?: string): Promise<string> {
  let salida: Buffer;
  try {
    salida = await sharp(Buffer.from(entrada as ArrayBuffer), { limitInputPixels: 60_000_000 })
      .rotate()
      .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
  } catch {
    throw new FotoInvalidaError("El archivo no es una imagen válida.");
  }
  const nombre = nombreFijo ?? `${randomUUID()}.webp`;

  if (USAR_BLOB) {
    const { put } = await import("@vercel/blob");
    await put(`${CARPETA_BLOB}/${nombre}`, salida, {
      access: "private",
      contentType: "image/webp",
      addRandomSuffix: false,
      allowOverwrite: Boolean(nombreFijo),
    });
  } else {
    await mkdir(DIRECTORIO_FOTOS, { recursive: true });
    await writeFile(path.join(/*turbopackIgnore: true*/ DIRECTORIO_FOTOS, nombre), salida);
  }
  return nombre;
}

/** Devuelve el contenido de la foto (listo para una Response) o null si no existe. */
export async function leerFoto(nombre: string): Promise<BodyInit | null> {
  if (!NOMBRE_VALIDO.test(nombre)) return null;
  try {
    if (USAR_BLOB) {
      const { get } = await import("@vercel/blob");
      const resultado = await get(`${CARPETA_BLOB}/${nombre}`, { access: "private" });
      return resultado?.stream ?? null;
    }
    return new Uint8Array(await readFile(path.join(/*turbopackIgnore: true*/ DIRECTORIO_FOTOS, nombre))) as Uint8Array<ArrayBuffer>;
  } catch {
    return null;
  }
}

export async function borrarFoto(nombre: string): Promise<void> {
  if (!NOMBRE_VALIDO.test(nombre)) return;
  if (USAR_BLOB) {
    const { del } = await import("@vercel/blob");
    await del(`${CARPETA_BLOB}/${nombre}`).catch(() => undefined);
    return;
  }
  await unlink(path.join(/*turbopackIgnore: true*/ DIRECTORIO_FOTOS, nombre)).catch(() => undefined);
}
