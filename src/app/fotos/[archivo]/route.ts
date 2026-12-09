import { leerFoto } from "@/lib/fotos";

/** Sirve las fotos subidas. Los nombres son UUID, así que nunca cambian: caché inmutable. */
export async function GET(_request: Request, { params }: RouteContext<"/fotos/[archivo]">) {
  const { archivo } = await params;
  const foto = await leerFoto(archivo);
  if (!foto) return new Response("Foto no encontrada", { status: 404 });

  return new Response(new Uint8Array(foto), {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
