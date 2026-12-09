"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { avisar } from "./avisos";

const MENSAJES: Record<string, string> = {
  eliminado: "La publicación fue eliminada.",
  reunido: "¡Qué alegría! Marcamos al perro como reunido con su familia. 🏠",
};

/** Muestra un aviso según un parámetro de la URL (?eliminado=1) y lo limpia. */
export function AvisoDesdeUrl() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const clave = Object.keys(MENSAJES).find((k) => params.has(k));
    if (!clave) return;
    avisar(MENSAJES[clave]);
    const resto = new URLSearchParams(params);
    resto.delete(clave);
    const query = resto.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [params, pathname, router]);

  return null;
}
