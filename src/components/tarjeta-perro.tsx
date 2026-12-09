import Image from "next/image";
import Link from "next/link";
import { SEXOS, TAMANOS } from "@/lib/catalogos";
import { fechaCorta } from "@/lib/fechas";
import { urlFoto } from "@/lib/fotos-url";
import type { PerroPublico } from "@/lib/perros";
import { TiempoDesde } from "./tiempo-desde";

export function TarjetaPerro({ perro, prioridad = false }: { perro: PerroPublico; prioridad?: boolean }) {
  const reunido = perro.estado === "reunido";
  return (
    <article className="caja overflow-hidden transition hover:-translate-x-1 hover:-translate-y-1 hover:-rotate-[0.4deg] hover:shadow-duro-lg focus-within:-translate-y-1 focus-within:shadow-duro-lg">
      <Link href={`/perro/${perro.id}`} className="block h-full" aria-label={`Ver la tarjeta del perro encontrado en ${perro.zona}`}>
        <div className="relative aspect-[4/3] border-b-3 border-tinta bg-papel">
          <Image
            src={urlFoto(perro.foto)}
            alt={`Perro encontrado en ${perro.zona}`}
            fill
            sizes="(min-width: 1024px) 280px, (min-width: 640px) 45vw, 92vw"
            priority={prioridad}
            className={`object-cover ${reunido ? "saturate-60" : ""}`}
          />
          <span
            className={`absolute top-3 left-3 rounded-full border-2 border-tinta px-3 py-0.5 text-sm font-extrabold ${
              reunido ? "bg-verde text-white" : "bg-amarillo"
            }`}
          >
            {reunido ? "🏠 ¡Volvió a casa!" : <TiempoDesde fecha={perro.fechaEncontrado} mayuscula />}
          </span>
        </div>
        <dl className="px-4 pt-2.5 pb-1 [&>div]:flex [&>div]:gap-1.5 [&>div]:border-b-2 [&>div]:border-dashed [&>div]:border-neutral-300 [&>div]:py-1.5 [&>div:last-child]:border-0">
          <div>
            <dt className="font-extrabold">En:</dt>
            <dd className="font-semibold">{perro.zona}</dd>
          </div>
          <div>
            <dt className="font-extrabold">Fecha:</dt>
            <dd className="font-semibold">
              <time dateTime={perro.fechaEncontrado}>{fechaCorta(perro.fechaEncontrado)}</time>
            </dd>
          </div>
          <div>
            <dt className="font-extrabold">¿Tiene collar?</dt>
            <dd className="font-semibold">{perro.collar ? "Sí" : "No"}</dd>
          </div>
        </dl>
        <div className="flex flex-wrap gap-1.5 px-4 pb-4">
          <span className="chip">{TAMANOS[perro.tamano]}</span>
          {perro.sexo !== "no_se" && <span className="chip">{SEXOS[perro.sexo]}</span>}
          {perro.sociable && <span className="chip chip-celeste">Sociable</span>}
        </div>
      </Link>
    </article>
  );
}
