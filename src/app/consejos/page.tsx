import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { IconoMas } from "@/components/iconos";

export const metadata: Metadata = {
  title: "Consejos útiles",
  description: "Qué hacer si perdiste a tu perro o si encontraste uno en la calle.",
};

const CONSEJOS = [
  {
    icono: "🔊",
    titulo: "Llamalo con su nombre, con calma",
    puntos: ["Caminá por la zona hablándole con un tono familiar.", "Evitá gritar o sonar enojado: podría asustarlo más."],
  },
  {
    icono: "🪧",
    titulo: "Colocá carteles en la zona",
    puntos: ["Incluí foto, nombre, descripción, zona y un número de contacto.", "Que sean visibles y resistentes al clima."],
  },
  {
    icono: "📸",
    titulo: "Tené una foto reciente de la mascota",
    puntos: ["Mostrala a vecinos, transeúntes y negocios cercanos.", "Usala también para buscarlo entre los perros encontrados."],
  },
  {
    icono: "🌐",
    titulo: "Usá redes sociales y grupos locales",
    puntos: [
      "Publicá en grupos de tu barrio o ciudad (Facebook, WhatsApp, etc.).",
      "Etiquetá a gente local y usá hashtags (#PerroPerdido + barrio).",
    ],
  },
  {
    icono: "📍",
    titulo: "Revisá bien tu casa y alrededores",
    puntos: ["Puede estar escondido por miedo.", "Pedí ayuda a familiares o vecinos para buscar."],
  },
  {
    icono: "⏰",
    titulo: "¡No te rindas!",
    puntos: ["Algunas mascotas aparecen después de días o semanas.", "Repetí los carteles y publicaciones con frecuencia."],
  },
];

const SI_ENCONTRASTE = [
  ["Revisá si tiene chapita o collar", "con un teléfono o nombre."],
  ["Llevalo a una veterinaria:", "pueden leer gratis si tiene microchip."],
  ["Sacale fotos claras,", "de cuerpo entero y de cerca."],
  ["Publicalo acá", "con el lugar exacto y la fecha. ¡Compartí la tarjeta!"],
];

export default function Consejos() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 pb-12 sm:px-5">
      <header className="mb-8 text-center">
        <h1 className="titulo-pagina">Consejos útiles al perder una mascota</h1>
        <p>Las primeras horas son clave. Estas son las cosas que más ayudan.</p>
      </header>

      <section className="panel">
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CONSEJOS.map((c) => (
            <li key={c.titulo} className="caja px-5 py-5">
              <span aria-hidden="true" className="mb-2 block text-4xl">
                {c.icono}
              </span>
              <h2 className="mb-2 text-xl">{c.titulo}</h2>
              <ul className="list-disc space-y-1 pl-5 font-semibold marker:text-rosa">
                {c.puntos.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-center">
          ¿Perdiste a tu perro?{" "}
          <Link href="/" className="enlace">
            Revisá los perros encontrados
          </Link>{" "}
          o buscalo en el{" "}
          <Link href="/mapa" className="enlace">
            mapa
          </Link>
          .
        </p>
      </section>

      <section
        aria-labelledby="titulo-encontraste"
        className="panel mt-10 grid items-center gap-6 bg-celeste-claro! md:grid-cols-[220px_1fr]"
      >
        <Image src="/img/ilustraciones/panuelo.png" alt="" width={432} height={419} className="mx-auto w-44 md:w-full" />
        <div>
          <h2 id="titulo-encontraste" className="mb-3 text-[clamp(1.5rem,3.5vw,2.1rem)]">
            ¿Y si encontraste un perro?
          </h2>
          <ol className="mb-5 grid gap-2">
            {SI_ENCONTRASTE.map(([fuerte, resto], i) => (
              <li key={fuerte} className="flex items-start gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-full border-2 border-tinta bg-rosa font-titulo">
                  {i + 1}
                </span>
                <span className="pt-0.5">
                  <strong>{fuerte}</strong> {resto}
                </span>
              </li>
            ))}
          </ol>
          <Link href="/agregar" className="btn btn-rosa">
            <IconoMas /> Agregar perro
          </Link>
        </div>
      </section>
    </div>
  );
}
