"use server";

import { eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { obtenerDb } from "@/db";
import { perros, sugerencias } from "@/db/schema";
import { codigoValido, generarCodigo, hashCodigo } from "@/lib/codigos";
import { borrarFoto, FotoInvalidaError, guardarFoto } from "@/lib/fotos";
import { superaLimite } from "@/lib/limite";
import { textoDeBusqueda } from "@/lib/texto";
import { obtenerPerroParaGestion, TAG_PERROS, tagPerro } from "@/lib/perros";
import {
  esquemaCodigo,
  esquemaId,
  esquemaPerro,
  esquemaSugerencia,
  formDataAObjeto,
  type CampoPerro,
} from "@/lib/validacion";

const HORA = 60 * 60 * 1000;

// ---------------------------------------------------------------------------
// Publicar un perro
// ---------------------------------------------------------------------------
export type EstadoPublicar =
  | { ok: true; id: string; codigo: string }
  | { ok: false; mensaje: string; errores: Partial<Record<CampoPerro, string>> };

export async function publicarPerro(_previo: EstadoPublicar | null, formData: FormData): Promise<EstadoPublicar> {
  if (await superaLimite("publicar", 10, HORA)) {
    return { ok: false, mensaje: "Publicaste muchos perros seguidos. Probá de nuevo en un rato.", errores: {} };
  }

  const resultado = esquemaPerro.safeParse(formDataAObjeto(formData));
  if (!resultado.success) {
    const { fieldErrors } = z.flattenError(resultado.error);
    const errores = Object.fromEntries(Object.entries(fieldErrors).map(([campo, msjs]) => [campo, msjs?.[0]]));
    return { ok: false, mensaje: "Revisá los campos marcados en rojo.", errores };
  }

  const { foto: archivo, ...datos } = resultado.data;
  let foto: string;
  try {
    foto = await guardarFoto(await archivo.arrayBuffer());
  } catch (error) {
    if (error instanceof FotoInvalidaError) {
      return { ok: false, mensaje: "Revisá la foto.", errores: { foto: error.message } };
    }
    throw error;
  }

  const codigo = generarCodigo();
  const db = await obtenerDb();
  const [{ id }] = await db
    .insert(perros)
    .values({ ...datos, foto, codigoHash: hashCodigo(codigo), textoBusqueda: textoDeBusqueda(datos) })
    .returning({ id: perros.id });

  updateTag(TAG_PERROS);
  return { ok: true, id, codigo };
}

// ---------------------------------------------------------------------------
// Gestionar una publicación con el código
// ---------------------------------------------------------------------------
export type EstadoGestion = { error: string } | null;

type Verificacion =
  | { ok: false; error: string }
  | { ok: true; perro: NonNullable<Awaited<ReturnType<typeof obtenerPerroParaGestion>>> };

async function verificarCodigo(id: string, formData: FormData): Promise<Verificacion> {
  const fallo = (error: string) => ({ ok: false, error }) as const;
  if (!esquemaId.safeParse(id).success) return fallo("Publicación inexistente.");
  if (await superaLimite("codigo", 20, HORA)) return fallo("Demasiados intentos. Probá más tarde.");

  const datos = esquemaCodigo.safeParse(formDataAObjeto(formData));
  if (!datos.success) return fallo("Ingresá el código de gestión.");

  const perro = await obtenerPerroParaGestion(id);
  if (!perro) return fallo("Esa publicación ya no existe.");
  if (!codigoValido(datos.data.codigo, perro.codigoHash)) {
    return fallo("El código no es correcto. Es el que te dimos al publicar el perro.");
  }
  return { ok: true, perro };
}

export async function marcarReunido(id: string, _previo: EstadoGestion, formData: FormData): Promise<EstadoGestion> {
  const verificacion = await verificarCodigo(id, formData);
  if (!verificacion.ok) return { error: verificacion.error };

  const db = await obtenerDb();
  await db.update(perros).set({ estado: "reunido", reunidoEn: new Date() }).where(eq(perros.id, id));
  updateTag(TAG_PERROS);
  updateTag(tagPerro(id));
  redirect(`/perro/${id}?reunido=1`);
}

export async function eliminarPerro(id: string, _previo: EstadoGestion, formData: FormData): Promise<EstadoGestion> {
  const verificacion = await verificarCodigo(id, formData);
  if (!verificacion.ok) return { error: verificacion.error };

  const db = await obtenerDb();
  await db.delete(perros).where(eq(perros.id, id));
  await borrarFoto(verificacion.perro.foto);
  updateTag(TAG_PERROS);
  updateTag(tagPerro(id));
  redirect("/?eliminado=1");
}

// ---------------------------------------------------------------------------
// Sugerencias
// ---------------------------------------------------------------------------
export type EstadoSugerencia = { ok: boolean; mensaje: string } | null;

export async function enviarSugerencia(_previo: EstadoSugerencia, formData: FormData): Promise<EstadoSugerencia> {
  const resultado = esquemaSugerencia.safeParse(formDataAObjeto(formData));
  if (!resultado.success) {
    const primero = resultado.error.issues.find((i) => i.path[0] !== "web");
    if (!primero) return { ok: true, mensaje: "¡Gracias por tu sugerencia!" }; // bot: se descarta en silencio
    return { ok: false, mensaje: primero.message };
  }
  if (await superaLimite("sugerencia", 5, HORA)) {
    return { ok: false, mensaje: "Recibimos varias sugerencias tuyas. ¡Gracias! Probá de nuevo más tarde." };
  }

  const { mensaje, nombre, email, pagina } = resultado.data;
  const db = await obtenerDb();
  await db.insert(sugerencias).values({ mensaje, nombre, email, pagina });
  return { ok: true, mensaje: "¡Gracias por tu sugerencia! La vamos a leer con atención." };
}
