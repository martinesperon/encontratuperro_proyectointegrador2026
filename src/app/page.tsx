import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { AvisoDesdeUrl } from "@/components/aviso-url";
import { FiltrosListado } from "@/components/filtros";
import { IconoMas } from "@/components/iconos";
import { TarjetaPerro } from "@/components/tarjeta-perro";
import { filtrosAQuery, hayFiltros, leerFiltros } from "@/lib/filtros";
import { listarPerros, obtenerEstadisticas } from "@/lib/perros";

export default function Inicio({ searchParams }: PageProps<"/">) {
  return (
    <>
      <Suspense>
        <AvisoDesdeUrl />
      </Suspense>

      <section className="mx-auto grid max-w-6xl items-center gap-6 px-4 pt-10 pb-6 sm:px-5 md:grid-cols-[1.1fr_0.9fr] md:pt-14">
        <div>
          <h1 className="mb-4 text-[clamp(2.1rem,5.5vw,3.6rem)]">¿Encontraste un perro perdido?</h1>
          <p className="max-w-[34ch] text-xl">
            Publicalo en minutos con una foto y el lugar donde lo viste. Así su familia lo puede encontrar más rápido.
          </p>
          <div className="my-6 flex flex-wrap gap-4">
            <Link href="/agregar" className="btn btn-rosa btn-grande">
              <IconoMas /> Agregar perro
            </Link>
            <Link href="/mapa" className="btn btn-grande">
              🗺️ Ver el mapa
            </Link>
          </div>
          <Suspense fallback={<div className="h-9" />}>
            <Contadores />
          </Suspense>
        </div>
        <div aria-hidden="true" className="relative mx-auto min-h-44 w-full max-w-72 sm:min-h-52 sm:max-w-md md:min-h-90 md:max-w-none">
          <Image src="/img/ilustraciones/corgi.png" alt="" width={440} height={520} priority className="absolute bottom-0 left-[4%] w-[46%] drop-shadow-[4px_4px_0_rgb(0_0_0/0.15)]" />
          <Image src="/img/ilustraciones/doberman.png" alt="" width={520} height={468} priority className="absolute top-0 right-0 w-[52%] drop-shadow-[4px_4px_0_rgb(0_0_0/0.15)]" />
          <Image src="/img/ilustraciones/plato.png" alt="" width={450} height={297} className="absolute right-[8%] bottom-0 w-[26%]" />
        </div>
      </section>

      <section aria-labelledby="titulo-listado" className="mx-auto max-w-6xl px-4 pt-4 pb-10 sm:px-5">
        <Suspense fallback={<EsqueletoListado />}>
          <Listado searchParams={searchParams} />
        </Suspense>
      </section>

      <ComoFunciona />
    </>
  );
}

async function Contadores() {
  await connection();
  const { buscando, reunidos } = await obtenerEstadisticas();
  return (
    <ul aria-label="Números del sitio" className="flex flex-wrap gap-2.5">
      <li className="rounded-full border-2 border-tinta bg-white px-3.5 py-1">
        <strong className="font-titulo text-lg">{buscando}</strong>{" "}
        {buscando === 1 ? "perro busca" : "perros buscan"} a su familia
      </li>
      {reunidos > 0 && (
        <li className="rounded-full border-2 border-tinta bg-white px-3.5 py-1">
          <strong className="font-titulo text-lg">{reunidos}</strong> ya {reunidos === 1 ? "volvió" : "volvieron"} a casa
        </li>
      )}
    </ul>
  );
}

async function Listado({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const filtros = leerFiltros(await searchParams);
  const { perros, total, paginas } = await listarPerros(filtros);
  const titulo =
    filtros.estado === "reunido"
      ? "Perros que ya volvieron a casa"
      : filtros.estado === "todos"
        ? "Todas las publicaciones"
        : "Perros que buscan a su familia";

  return (
    <>
      <div className="mb-4">
        <h2 id="titulo-listado" className="text-[clamp(1.5rem,3.5vw,2.1rem)]">{titulo}</h2>
        <p className="opacity-80">¿Perdiste a tu perro? Buscá por barrio o localidad y revisá las tarjetas.</p>
      </div>

      <FiltrosListado key={filtrosAQuery(filtros)} filtros={filtros} />

      <p aria-live="polite" className="mx-1 mt-4 mb-3 min-h-6">
        {total > 0 && `${total} ${total === 1 ? "publicación" : "publicaciones"}${filtros.q ? ` para «${filtros.q}»` : ""}`}
      </p>

      {perros.length > 0 ? (
        <>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-6 lg:gap-8">
            {perros.map((perro, i) => (
              <TarjetaPerro key={perro.id} perro={perro} prioridad={i < 4} />
            ))}
          </div>
          {paginas > 1 && (
            <nav aria-label="Páginas" className="mt-8 flex items-center justify-center gap-4">
              {filtros.pagina > 1 && (
                <Link className="btn btn-chico" href={`/${filtrosAQuery(filtros, { pagina: filtros.pagina - 1 })}`}>
                  ← Anterior
                </Link>
              )}
              <span>
                Página {filtros.pagina} de {paginas}
              </span>
              {filtros.pagina < paginas && (
                <Link className="btn btn-chico" href={`/${filtrosAQuery(filtros, { pagina: filtros.pagina + 1 })}`}>
                  Siguiente →
                </Link>
              )}
            </nav>
          )}
        </>
      ) : (
        <div className="caja px-6 py-10 text-center">
          <Image src="/img/ilustraciones/cucha.png" alt="" width={180} height={142} className="mx-auto mb-4" />
          <h3 className="mb-2 text-2xl">No hay perros que coincidan con tu búsqueda</h3>
          <p>Probá con otro barrio o quitá algunos filtros. Si encontraste un perro, ¡sumalo!</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {hayFiltros(filtros) && (
              <Link href="/" className="btn">
                Ver todos
              </Link>
            )}
            <Link href="/agregar" className="btn btn-rosa">
              <IconoMas /> Agregar perro
            </Link>
          </div>
        </div>
      )}
    </>
  );
}

function EsqueletoListado() {
  return (
    <div aria-busy="true" aria-label="Cargando perros">
      <div className="mb-4 h-10 w-80 max-w-full animate-pulse rounded-xl bg-white/40" />
      <div className="mb-8 h-20 animate-pulse rounded-[var(--radius-tarjeta)] bg-white/40" />
      <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-6 lg:gap-8">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="h-96 animate-pulse rounded-[var(--radius-tarjeta)] bg-white/40" />
        ))}
      </div>
    </div>
  );
}

const PASOS = [
  { titulo: "Encontrás un perro", texto: "Sacale una foto y fijate si tiene collar o chapita con datos." },
  { titulo: "Lo publicás acá", texto: "Completá dónde y cuándo lo encontraste. Te lleva menos de 2 minutos." },
  { titulo: "Su familia te contacta", texto: "Compartí la tarjeta en redes o imprimí un cartel para llegar a más gente." },
];

function ComoFunciona() {
  return (
    <section aria-labelledby="titulo-pasos" className="mx-auto max-w-6xl px-4 pb-10 sm:px-5">
      <h2 id="titulo-pasos" className="text-center text-[clamp(1.6rem,4vw,2.3rem)]">
        ¿Cómo funciona?
      </h2>
      <ol className="mt-8 grid gap-8 sm:grid-cols-3 sm:gap-6">
        {PASOS.map((paso, i) => (
          <li key={paso.titulo} className="caja relative px-5 pt-7 pb-5">
            <span className="absolute -top-5 left-5 grid size-11 place-items-center rounded-full border-3 border-tinta bg-rosa font-titulo text-xl">
              {i + 1}
            </span>
            <h3 className="mt-1 mb-1 text-xl">{paso.titulo}</h3>
            <p className="font-semibold">{paso.texto}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
