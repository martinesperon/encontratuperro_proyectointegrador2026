import type { Metadata } from "next";
import Image from "next/image";
import { IconoFacebook, IconoInstagram, IconoMail } from "@/components/iconos";
import { BotonSugerencia } from "@/components/sugerencias";
import { CREDITOS_FOTOS } from "@/lib/creditos-fotos";
import { SITIO } from "@/lib/sitio";

export const metadata: Metadata = {
  title: "Sobre nosotros",
  description: "Quiénes somos, nuestra misión y cómo podés colaborar para que más perros vuelvan a casa.",
};

const REDES = [
  { href: `https://www.instagram.com/${SITIO.instagram}/`, texto: `@${SITIO.instagram}`, Icono: IconoInstagram, externo: true },
  { href: `mailto:${SITIO.email}`, texto: SITIO.email, Icono: IconoMail, externo: false },
  { href: `https://www.facebook.com/${SITIO.facebook}`, texto: SITIO.facebook, Icono: IconoFacebook, externo: true },
];

export default function Nosotros() {
  return (
    <div className="mx-auto max-w-5xl px-4 pt-8 pb-12 sm:px-5">
      <header className="mb-8 text-center">
        <h1 className="titulo-pagina">Sobre nosotros</h1>
      </header>

      <section className="panel grid gap-8">
        <div className="grid gap-5 md:grid-cols-2">
          <article className="caja px-6 py-5">
            <h2 className="mb-2 text-2xl">
              <span aria-hidden="true">🐾</span> ¿Quiénes somos?
            </h2>
            <p className="font-semibold">
              Somos un grupo de personas amantes de los animales que decidimos crear esta plataforma para ayudar a reunir
              perros perdidos con sus familias.
            </p>
          </article>
          <article className="caja px-6 py-5">
            <h2 className="mb-2 text-2xl">
              <span aria-hidden="true">🎯</span> Nuestra misión
            </h2>
            <p className="font-semibold">
              Ayudar a encontrar perros perdidos de forma rápida, colaborativa y accesible para todos, usando la
              tecnología y la comunidad.
            </p>
          </article>
        </div>

        <div className="grid items-center gap-6 rounded-[var(--radius-tarjeta)] border-3 border-tinta bg-celeste-claro px-6 py-5 sm:grid-cols-[180px_1fr]">
          <Image src="/img/ilustraciones/pelota.png" alt="" width={400} height={355} className="mx-auto w-36 sm:w-full" />
          <div>
            <h2 className="mb-3 text-2xl">
              <span aria-hidden="true">🔄</span> Cómo podés colaborar
            </h2>
            <ul className="grid gap-1.5 font-semibold [&>li]:flex [&>li]:gap-2 [&>li]:before:text-verde [&>li]:before:content-['✔']">
              <li>Compartiendo las publicaciones</li>
              <li>Difundiendo la página</li>
              <li>Ayudando en la búsqueda de perros cercanos</li>
              <li>
                <span>
                  Enviando <BotonSugerencia className="enlace">sugerencias para mejorar el sitio</BotonSugerencia>
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div>
          <h2 className="mb-4 text-center text-2xl">
            <span aria-hidden="true">🌐</span> Redes sociales y email
          </h2>
          <ul className="flex flex-wrap justify-center gap-3">
            {REDES.map(({ href, texto, Icono, externo }) => (
              <li key={href}>
                <a
                  href={href}
                  {...(externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="btn bg-white"
                >
                  <Icono /> {texto}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <details className="text-sm">
          <summary className="cursor-pointer font-extrabold">Créditos de las fotos de ejemplo</summary>
          <p className="mt-2 mb-1">Algunas fotos de ejemplo son de Wikimedia Commons, con licencias libres:</p>
          <ul className="list-disc pl-5">
            {CREDITOS_FOTOS.map((c) => (
              <li key={c.archivo}>
                <a href={c.url} target="_blank" rel="noopener noreferrer" className="enlace">
                  {c.titulo}
                </a>{" "}
                · {c.autor} · {c.licencia}
              </li>
            ))}
          </ul>
        </details>
      </section>
    </div>
  );
}
