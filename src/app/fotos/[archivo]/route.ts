import { obtenerDb } from "@/db";
import { MODO_DEMO } from "@/lib/entorno";
import { leerFoto } from "@/lib/fotos";

/** Sirve las fotos subidas. Los nombres son UUID, así que nunca cambian: caché inmutable. */
export async function GET(_request: Request, { params }: RouteContext<"/fotos/[archivo]">) {
  const { archivo } = await params;
  // En el modo demostración cada servidor arma su propia base al arrancar (y con ella
  // guarda las fotos de los ejemplos): hay que esperar a que esté lista.
  if (MODO_DEMO) await obtenerDb();
  const foto = await leerFoto(archivo);
  if (!foto) return new Response("Foto no encontrada", { status: 404 });

  return new Response(foto, {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
