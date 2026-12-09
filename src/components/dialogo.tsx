"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { IconoCerrar } from "./iconos";

type Props = {
  abierto: boolean;
  alCerrar: () => void;
  titulo: string;
  children: ReactNode;
};

/** Diálogo modal accesible basado en el elemento nativo <dialog>. */
export function Dialogo({ abierto, alCerrar, titulo, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialogo = ref.current;
    if (!dialogo) return;
    if (abierto && !dialogo.open) dialogo.showModal();
    if (!abierto && dialogo.open) dialogo.close();
  }, [abierto]);

  return (
    <dialog
      ref={ref}
      aria-label={titulo}
      onClose={alCerrar}
      onClick={(e) => e.target === ref.current && alCerrar()}
      className="m-auto w-[min(520px,92vw)] bg-transparent p-0 open:animate-entrar"
    >
      <div className="caja relative p-6">
        <button
          type="button"
          onClick={alCerrar}
          aria-label="Cerrar"
          className="absolute top-4 right-4 grid size-10 cursor-pointer place-items-center rounded-full border-2 border-tinta bg-white"
        >
          <IconoCerrar />
        </button>
        <h2 className="mb-3 pr-12 text-2xl">{titulo}</h2>
        {children}
      </div>
    </dialog>
  );
}
