"use client";

import { useSearchParams } from "next/navigation";
import { useSyncExternalStore } from "react";
import { leerCodigoLocal } from "@/lib/codigos-locales";
import { avisar } from "../avisos";

const sinSuscripcion = () => () => {};

/** Después de publicar, muestra el código de gestión (guardado en este navegador). */
export function AvisoCodigoNuevo({ id }: { id: string }) {
  const recienPublicado = useSearchParams().has("publicado");
  const codigo = useSyncExternalStore(sinSuscripcion, () => leerCodigoLocal(id), () => "");
  if (!recienPublicado || !codigo) return null;

  const copiar = async () => {
    await navigator.clipboard.writeText(codigo);
    avisar("Código copiado. ¡Guardalo en un lugar seguro!");
  };

  return (
    <section
      aria-labelledby="titulo-codigo"
      className="mb-6 flex animate-entrar flex-wrap items-center justify-between gap-4 rounded-[var(--radius-tarjeta)] border-3 border-tinta bg-amarillo px-6 py-5 shadow-duro"
    >
      <div>
        <h2 id="titulo-codigo" className="mb-1 text-2xl">¡Listo! Tu perro ya está publicado 🎉</h2>
        <p className="max-w-[60ch] font-semibold">
          Guardá este <strong>código de gestión</strong>: lo vas a necesitar para marcar al perro como encontrado o para
          borrar la publicación. También quedó guardado en este navegador.
        </p>
      </div>
      <div className="flex items-center gap-3">
        <output className="rounded-xl border-3 border-tinta bg-white py-1 pr-2 pl-3 font-mono text-3xl font-extrabold tracking-[0.25em]">
          {codigo}
        </output>
        <button type="button" onClick={copiar} className="btn btn-chico">
          Copiar código
        </button>
      </div>
    </section>
  );
}
