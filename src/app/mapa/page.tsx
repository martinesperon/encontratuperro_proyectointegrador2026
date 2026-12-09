import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { MapaPerros } from "@/components/mapas";
import { perrosParaMapa } from "@/lib/perros";

export const metadata: Metadata = {
  title: "Mapa de perros",
  description: "Mirá en el mapa dónde se encontraron los perros publicados y buscá por barrio o localidad.",
};

export default function Mapa() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 pb-12 sm:px-5">
      <header className="mb-6 text-center">
        <h1 className="titulo-pagina">Mapa de perros</h1>
        <p>Tocá una foto para ver los datos del perro. Buscá tu barrio para ver los que se encontraron cerca.</p>
      </header>
      <section className="panel">
        <Suspense fallback={<div className="h-[min(62vh,560px)] min-h-85 animate-pulse rounded-xl bg-white/50" />}>
          <MapaConDatos />
        </Suspense>
      </section>
    </div>
  );
}

async function MapaConDatos() {
  await connection();
  return <MapaPerros perros={await perrosParaMapa()} />;
}
