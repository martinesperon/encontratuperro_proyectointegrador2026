"use client";

import dynamic from "next/dynamic";

/** Leaflet necesita `window`: los mapas se cargan solo en el navegador. */
const cargando = () => <div className="grid h-full w-full animate-pulse place-items-center bg-celeste-claro">Cargando mapa…</div>;

export const MiniMapa = dynamic(() => import("./mini-mapa"), { ssr: false, loading: cargando });
export const SelectorUbicacion = dynamic(() => import("./selector-ubicacion"), { ssr: false, loading: cargando });
export const MapaPerros = dynamic(() => import("./mapa-perros"), { ssr: false, loading: cargando });
