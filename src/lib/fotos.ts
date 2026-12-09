import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

/**
 * Almacenamiento de fotos en disco. En un despliegue serverless conviene
 * cambiar estas tres funciones por un almacenamiento de objetos (S3, R2, etc.).
 */
// Carpeta de datos (no es código): se excluye del rastreo de archivos del build.
export const DIRECTORIO_FOTOS = path.resolve(/*turbopackIgnore: true*/ process.env.DIRECTORIO_FOTOS ?? path.join(process.cwd(), ".data", "fotos"));

const NOMBRE_VALIDO = /^[a-z0-9-]+\.webp$/;

export class FotoInvalidaError extends Error {}

/**
 * Valida la imagen, la endereza según su EXIF, la achica a 1600 px y la guarda
 * en WebP. Al recodificarla se descartan los metadatos (por ejemplo, el GPS del celular).
 * Devuelve el nombre del archivo guardado.
 */
export async function guardarFoto(entrada: Buffer | ArrayBuffer): Promise<string> {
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
  const nombre = `${randomUUID()}.webp`;
  await mkdir(DIRECTORIO_FOTOS, { recursive: true });
  await writeFile(path.join(/*turbopackIgnore: true*/ DIRECTORIO_FOTOS, nombre), salida);
  return nombre;
}

export async function leerFoto(nombre: string): Promise<Buffer | null> {
  if (!NOMBRE_VALIDO.test(nombre)) return null;
  try {
    return await readFile(path.join(/*turbopackIgnore: true*/ DIRECTORIO_FOTOS, nombre));
  } catch {
    return null;
  }
}

export async function borrarFoto(nombre: string): Promise<void> {
  if (!NOMBRE_VALIDO.test(nombre)) return;
  await unlink(path.join(/*turbopackIgnore: true*/ DIRECTORIO_FOTOS, nombre)).catch(() => undefined);
}

