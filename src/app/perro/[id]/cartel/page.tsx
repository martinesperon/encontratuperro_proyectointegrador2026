import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BotonImprimir } from "@/components/ficha/boton-imprimir";
import { TAMANOS } from "@/lib/catalogos";
import { fechaCorta } from "@/lib/fechas";
import { urlFoto } from "@/lib/fotos-url";
import { obtenerPerro } from "@/lib/perros";
import { SITIO } from "@/lib/sitio";
import { telefonoLegible } from "@/lib/telefono";
import { esquemaId } from "@/lib/validacion";

export const metadata: Metadata = { title: "Cartel para imprimir", robots: { index: false } };

export default function PaginaCartel({ params }: PageProps<"/perro/[id]/cartel">) {
  return (
    <Suspense fallback={<div className="mx-auto my-8 h-[60rem] max-w-[210mm] animate-pulse bg-white/50" />}>
      <Cartel params={params} />
    </Suspense>
  );
}

async function Cartel({ params }: Pick<PageProps<"/perro/[id]/cartel">, "params">) {
  const { id } = await params;
  const perro = esquemaId.safeParse(id).success ? await obtenerPerro(id) : null;
  if (!perro) notFound();

  const enlace = `${SITIO.url.replace(/^https?:\/\//, "")}/perro/${perro.id}`;

  return (
    <div className="px-4 py-6 print:p-0">
      <div className="mx-auto mb-4 flex max-w-[210mm] flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href={`/perro/${perro.id}`} className="font-extrabold hover:underline">
          ← Volver a la tarjeta
        </Link>
        <BotonImprimir />
      </div>

      <article className="mx-auto grid max-w-[210mm] gap-5 border-3 border-tinta bg-white p-8 text-center text-tinta shadow-duro print:max-w-none print:border-0 print:p-0 print:shadow-none">
        <header>
          <p className="font-titulo text-3xl text-rosa">¿Es tu perro?</p>
          <h1 className="text-6xl tracking-tight uppercase">Perro encontrado</h1>
        </header>
        <Image
          src={urlFoto(perro.foto)}
          alt="Foto del perro"
          width={800}
          height={600}
          priority
          className="mx-auto max-h-[105mm] w-auto rounded-xl border-3 border-tinta object-contain"
        />
        <ul className="grid gap-1.5 text-left text-xl [&_strong]:font-titulo">
          <li>
            <strong>Dónde:</strong> {[perro.lugar, perro.zona].filter(Boolean).join(", ")}
          </li>
          <li>
            <strong>Cuándo:</strong> {fechaCorta(perro.fechaEncontrado)}
          </li>
          <li>
            <strong>Cómo es:</strong> {perro.descripcion}
          </li>
          <li>
            <strong>Collar:</strong> {perro.collar ? "Sí" : "No"} · <strong>Tamaño:</strong> {TAMANOS[perro.tamano]}
          </li>
        </ul>
        <div className="rounded-xl border-3 border-tinta bg-amarillo px-4 py-3 print:[print-color-adjust:exact]">
          <p className="text-xl font-extrabold">Comunicate con {perro.contactoNombre}</p>
          <p className="font-titulo text-5xl">{telefonoLegible(perro.contactoTelefono)}</p>
        </div>
        <footer className="flex items-center justify-center gap-3 text-left">
          <Image src="/img/logo.svg" alt="" width={44} height={44} />
          <p>
            Mirá la publicación completa en <strong>{SITIO.nombre}</strong>
            <br />
            <span className="font-mono text-sm break-all">{enlace}</span>
          </p>
        </footer>
      </article>
    </div>
  );
}
