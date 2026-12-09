import { z } from "zod";
import { hoyEnArgentina } from "./fechas";
import { limpiarTelefono } from "./telefono";

const MAX_FOTO_MB = 8;
const TIPOS_FOTO = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];

const texto = (min: number, max: number, error: string) =>
  z.string({ error }).trim().min(min, { error }).max(max, { error: `Máximo ${max} caracteres.` });

const siNo = (error: string) =>
  z.enum(["si", "no"], { error }).transform((valor) => valor === "si");

const coordenada = (min: number, max: number) =>
  z
    .string()
    .optional()
    .transform((v) => (v ? Number(v) : null))
    .refine((v) => v === null || (Number.isFinite(v) && v >= min && v <= max), {
      error: "El punto marcado está fuera de Argentina.",
    });

export const esquemaPerro = z.object({
  zona: texto(3, 80, "Indicá el barrio o la localidad donde lo encontraste."),
  lugar: z.string().trim().max(160).optional().default(""),
  fechaEncontrado: z.iso
    .date({ error: "Elegí la fecha en que lo encontraste." })
    .refine((f) => f <= hoyEnArgentina(), { error: "La fecha no puede ser futura." })
    .refine((f) => f >= "2000-01-01", { error: "Revisá la fecha." }),
  dondeEsta: texto(3, 200, "Contanos dónde está el perro ahora."),
  descripcion: texto(10, 600, "Describilo un poco más (al menos 10 caracteres)."),
  tamano: z.enum(["chico", "mediano", "grande"], { error: "Elegí el tamaño." }),
  sexo: z.enum(["macho", "hembra", "no_se"]).catch("no_se"),
  collar: siNo("Elegí una opción."),
  sociable: siNo("Elegí una opción."),
  lat: coordenada(-56, -21),
  lng: coordenada(-74, -53),
  contactoNombre: texto(2, 60, "Escribí tu nombre."),
  contactoTelefono: z
    .string({ error: "Ingresá tu celular." })
    .transform(limpiarTelefono)
    .refine((t) => t.length >= 8 && t.length <= 11, {
      error: "Ingresá un celular válido, con característica (ej.: 11 4593 9431).",
    }),
  foto: z
    .instanceof(File, { error: "Adjuntá una foto del perro." })
    .refine((f) => f.size > 0, { error: "Adjuntá una foto del perro: es lo que más ayuda a reconocerlo." })
    .refine((f) => f.size <= MAX_FOTO_MB * 1024 * 1024, { error: `La foto no puede pesar más de ${MAX_FOTO_MB} MB.` })
    .refine((f) => TIPOS_FOTO.includes(f.type), { error: "El archivo tiene que ser una imagen JPG, PNG o WEBP." }),
});

export type DatosPerro = z.infer<typeof esquemaPerro>;
export type CampoPerro = keyof z.input<typeof esquemaPerro>;

export const esquemaSugerencia = z.object({
  mensaje: texto(5, 1000, "Escribí tu sugerencia (al menos 5 caracteres)."),
  nombre: z.string().trim().max(60).optional().default(""),
  email: z.union([z.literal(""), z.email({ error: "El email no parece válido." }).max(120)]).optional().default(""),
  pagina: z.string().max(200).optional().default(""),
  // Campo trampa: las personas no lo ven, los bots lo completan.
  web: z.string().max(0).optional(),
});

export const esquemaCodigo = z.object({
  codigo: z.string().trim().min(4, { error: "Ingresá el código de gestión." }).max(12),
});

export const esquemaId = z.uuid();

/** Convierte FormData en un objeto plano (ignorando los campos internos de React). */
export function formDataAObjeto(formData: FormData): Record<string, FormDataEntryValue> {
  return Object.fromEntries([...formData.entries()].filter(([clave]) => !clave.startsWith("$ACTION")));
}
