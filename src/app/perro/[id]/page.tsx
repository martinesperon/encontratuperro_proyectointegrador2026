import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AvisoDesdeUrl } from "@/components/aviso-url";
import { AccionesPerro } from "@/components/ficha/acciones-perro";
import { AvisoCodigoNuevo } from "@/components/ficha/aviso-codigo-nuevo";
import { IconoTelefono, IconoWhatsapp } from "@/components/iconos";
import { MiniMapa } from "@/components/mapas";
import { TarjetaPerro } from "@/components/tarjeta-perro";
import { TiempoDesde } from "@/components/tiempo-desde";
import { ESTADOS, SEXOS, TAMANOS } from "@/lib/catalogos";
import { fechaCorta } from "@/lib/fechas";
import { urlFoto } from "@/lib/fotos-url";
import { obtenerPerro, perrosCercanos, type PerroPublico } from "@/lib/perros";
import { SITIO } from "@/lib/sitio";
import { telefonoLegible, urlLlamada, urlWhatsapp } from "@/lib/telefono";
import { esquemaId } from "@/lib/validacion";

async function buscarPerro(id: string) {
  return esquemaId.safeParse(id).success ? obtenerPerro(id) : null;
}

export async function generateMetadata({ params }: PageProps<"/perro/[id]">): Promise<Metadata> {
  const perro = await buscarPerro((await params).id);
  if (!perro) return { title: "Publicación no encontrada" };
  const titulo = `Perro encontrado en ${perro.zona}`;
  return {
    title: titulo,
    description: perro.descripcion.slice(0, 155),
    openGraph: { title: `¿Lo conocés? ${titulo}`, description: perro.descripcion, images: [urlFoto(perro.foto)] },
  };
}

export default function PaginaPerro({ params }: PageProps<"/perro/[id]">) {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 pb-12 sm:px-5">
      <Link href="/" className="mb-4 inline-block font-extrabold hover:underline">
        ← Volver a los perros encontrados
      </Link>
      <Suspense fallback={<div className="panel h-[34rem] animate-pulse bg-white/40" aria-busy="true" />}>
        <Ficha params={params} />
      </Suspense>
      <Suspense>
        <AvisoDesdeUrl />
      </Suspense>
    </div>
  );
}

async function Ficha({ params }: Pick<PageProps<"/perro/[id]">, "params">) {
  const { id } = await params;
  const perro = await buscarPerro(id);
  if (!perro) notFound();

  const reunido = perro.estado === "reunido";
  const telefono = telefonoLegible(perro.contactoTelefono);
  const mapsUrl =
    perro.lat !== null
      ? `https://www.google.com/maps/search/?api=1&query=${perro.lat},${perro.lng}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${perro.lugar} ${perro.zona}, Argentina`)}`;
  const mensajeWhatsapp = `¡Hola! Te escribo por el perro que publicaste en Encontrá tu perro: ${SITIO.url}/perro/${perro.id}`;

  return (
    <>
      <Suspense>
        <AvisoCodigoNuevo id={perro.id} />
      </Suspense>

      <article className="panel grid gap-6 p-4! sm:p-6! md:grid-cols-[1fr_1.3fr] xl:grid-cols-[1fr_1.45fr_0.8fr]">
        <div className="relative">
          <a href={urlFoto(perro.foto)} target="_blank" rel="noopener" title="Ver foto completa">
            <Image
              src={urlFoto(perro.foto)}
              alt={`Foto del perro encontrado en ${perro.zona}`}
              width={600}
              height={800}
              priority
              sizes="(min-width: 1280px) 340px, (min-width: 768px) 40vw, 92vw"
              className={`aspect-[3/4] w-full rounded-xl border-3 border-tinta bg-neutral-200 object-cover ${reunido ? "saturate-60" : ""}`}
            />
          </a>
          {reunido && (
            <span className="absolute top-4 left-4 rounded-full border-2 border-tinta bg-verde px-4 py-1.5 text-lg font-extrabold text-white">
              🏠 ¡Volvió a casa!
            </span>
          )}
        </div>

        <div className="rounded-xl border-3 border-tinta bg-celeste px-5 py-5">
          <h1 className="mb-1 text-[clamp(1.4rem,3vw,1.9rem)]">Perro encontrado en {perro.zona}</h1>
          <p className="mb-4">
            Publicado <TiempoDesde fecha={perro.creadoEn.toISOString().slice(0, 10)} /> ·{" "}
            <span
              className={`rounded-full border-2 border-tinta px-2 whitespace-nowrap ${reunido ? "bg-verde text-white" : "bg-amarillo"}`}
            >
              {ESTADOS[perro.estado]}
            </span>
          </p>
          <DatosPerro perro={perro} />

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border-3 border-tinta bg-white p-4">
            <div>
              <h2 className="text-lg">Contacto de quien lo encontró</h2>
              <p>
                <strong>{perro.contactoNombre}</strong> ·{" "}
                <a className="underline" href={urlLlamada(perro.contactoTelefono)}>
                  {telefono}
                </a>
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <a href={urlLlamada(perro.contactoTelefono)} className="btn btn-chico">
                <IconoTelefono className="size-5 text-verde" /> Llamar
              </a>
              <a
                href={urlWhatsapp(perro.contactoTelefono, mensajeWhatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-verde btn-chico"
              >
                <IconoWhatsapp /> WhatsApp
              </a>
            </div>
          </div>
        </div>

        <aside aria-label="Ubicación y acciones" className="flex flex-col gap-3 md:col-span-2 xl:col-span-1">
          <div className="h-56 overflow-hidden rounded-xl border-3 border-tinta bg-celeste-claro">
            {perro.lat !== null && perro.lng !== null ? (
              <MiniMapa lat={perro.lat} lng={perro.lng} />
            ) : (
              <div className="grid h-full place-items-center p-4 text-center">📍 {perro.zona}</div>
            )}
          </div>
          <AccionesPerro
            id={perro.id}
            zona={perro.zona}
            reunido={reunido}
            mapsUrl={mapsUrl}
            contacto={{ nombre: perro.contactoNombre, telefono, telUrl: urlLlamada(perro.contactoTelefono) }}
          />
        </aside>
      </article>

      <Cercanos id={perro.id} zona={perro.zona} />
    </>
  );
}

function DatosPerro({ perro }: { perro: PerroPublico }) {
  const valor = "mt-1 rounded-lg bg-white/55 px-3 py-1.5 font-semibold";
  return (
    <dl className="mb-5 grid gap-x-6 gap-y-3.5 sm:grid-cols-2 [&_dt]:font-titulo [&_dt]:text-[1.05rem] [&_dt]:font-semibold">
      <div>
        <dt>Lugar encontrado</dt>
        <dd className={valor}>{[perro.lugar, perro.zona].filter(Boolean).join(", ")}</dd>
      </div>
      <div>
        <dt>Fecha encontrado</dt>
        <dd className={valor}>
          <time dateTime={perro.fechaEncontrado}>{fechaCorta(perro.fechaEncontrado)}</time>
        </dd>
      </div>
      <div className="sm:col-span-2">
        <dt>Descripción del perro</dt>
        <dd className={`${valor} whitespace-pre-line`}>{perro.descripcion}</dd>
      </div>
      <div className="sm:col-span-2">
        <dt>¿Dónde se encuentra el perro?</dt>
        <dd className={valor}>{perro.dondeEsta}</dd>
      </div>
      <div className="sm:col-span-2">
        <dt>Datos extra</dt>
        <dd className="mt-1 flex flex-wrap gap-1.5">
          <span className="chip">{TAMANOS[perro.tamano]}</span>
          <span className="chip">{SEXOS[perro.sexo]}</span>
          <span className={`chip ${perro.sociable ? "chip-celeste" : ""}`}>{perro.sociable ? "Sociable" : "No es sociable"}</span>
          <span className={`chip ${perro.collar ? "chip-celeste" : ""}`}>{perro.collar ? "Tiene collar" : "NO tiene collar"}</span>
        </dd>
      </div>
    </dl>
  );
}

async function Cercanos({ id, zona }: { id: string; zona: string }) {
  const cercanos = await perrosCercanos(id, zona);
  if (cercanos.length === 0) return null;
  return (
    <section aria-labelledby="titulo-cercanos" className="mt-10">
      <h2 id="titulo-cercanos" className="mb-4 text-[clamp(1.4rem,3vw,1.9rem)]">
        Otros perros encontrados en {zona}
      </h2>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-6">
        {cercanos.map((p) => (
          <TarjetaPerro key={p.id} perro={p} />
        ))}
      </div>
    </section>
  );
}
