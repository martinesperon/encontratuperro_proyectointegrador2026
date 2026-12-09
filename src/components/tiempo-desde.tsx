"use client";

import { useSyncExternalStore } from "react";
import { fechaCorta, tiempoDesde } from "@/lib/fechas";

const sinSuscripcion = () => () => {};

/**
 * "Hace 3 días". Se calcula en el navegador (con la fecha del visitante) para
 * no depender de la hora del servidor ni romper el contenido en caché.
 */
export function TiempoDesde({ fecha, mayuscula = false }: { fecha: string; mayuscula?: boolean }) {
  const texto = useSyncExternalStore(
    sinSuscripcion,
    () => tiempoDesde(fecha),
    () => fechaCorta(fecha),
  );
  return <time dateTime={fecha}>{mayuscula ? texto.charAt(0).toUpperCase() + texto.slice(1) : texto}</time>;
}
