"use client";

import { useEffect, useState } from "react";
import { IconoCerrar } from "./iconos";

type Aviso = { id: number; texto: string; tipo: "exito" | "error" };

const EVENTO = "aviso";

/** Muestra un aviso flotante desde cualquier componente cliente. */
export function avisar(texto: string, tipo: Aviso["tipo"] = "exito") {
  window.dispatchEvent(new CustomEvent(EVENTO, { detail: { texto, tipo } }));
}

export function Avisos() {
  const [avisos, setAvisos] = useState<Aviso[]>([]);

  useEffect(() => {
    let contador = 0;
    const alRecibir = (e: Event) => {
      const { texto, tipo } = (e as CustomEvent<Omit<Aviso, "id">>).detail;
      const id = ++contador;
      // Un mismo mensaje no se apila si ya está en pantalla.
      setAvisos((lista) => (lista.some((a) => a.texto === texto) ? lista : [...lista, { id, texto, tipo }]));
      setTimeout(() => setAvisos((lista) => lista.filter((a) => a.id !== id)), 6000);
    };
    window.addEventListener(EVENTO, alRecibir);
    return () => window.removeEventListener(EVENTO, alRecibir);
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-20 z-50 mx-auto grid w-full max-w-xl gap-2 px-4"
    >
      {avisos.map((a) => (
        <div
          key={a.id}
          className={`pointer-events-auto flex animate-entrar items-center justify-between gap-3 rounded-xl border-3 border-tinta px-4 py-3 shadow-duro-sm ${
            a.tipo === "exito" ? "bg-verde-claro" : "bg-red-100"
          }`}
        >
          <span>{a.texto}</span>
          <button
            type="button"
            aria-label="Cerrar aviso"
            className="cursor-pointer"
            onClick={() => setAvisos((lista) => lista.filter((x) => x.id !== a.id))}
          >
            <IconoCerrar />
          </button>
        </div>
      ))}
    </div>
  );
}
