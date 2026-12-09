"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";

export default function ErrorPagina({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-5">
      <div className="panel text-center">
        <Image src="/img/ilustraciones/soga.png" alt="" width={200} height={197} className="mx-auto mb-4" />
        <h1 className="mb-2 text-[clamp(1.8rem,4vw,2.5rem)]">Algo salió mal</h1>
        <p className="mb-6">Tuvimos un problema al cargar esta página. Probá de nuevo en unos segundos.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="btn btn-rosa">
            Reintentar
          </button>
          <Link href="/" className="btn">
            Volver al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}
