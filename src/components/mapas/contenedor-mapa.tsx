"use client";

import { createLeafletContext, LeafletContext, type LeafletContextInterface } from "@react-leaflet/core";
import L, { type LatLngExpression, type MapOptions } from "leaflet";
import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react";

type Props = MapOptions & {
  center: LatLngExpression;
  zoom: number;
  className?: string;
  /** Recibe el mapa cuando se crea y `null` cuando se destruye. */
  alCrear?: (mapa: L.Map | null) => void;
  children?: ReactNode;
};

/**
 * Reemplazo de `<MapContainer>` de react-leaflet.
 *
 * Next.js conserva ocultas las pantallas ya visitadas (con `<Activity>` de React) para
 * que volver a ellas sea instantáneo. Al ocultarlas se ejecutan las limpiezas de los
 * efectos y al mostrarlas se vuelven a ejecutar. `MapContainer` destruye el mapa en la
 * limpieza pero nunca lo vuelve a crear, así que la segunda visita fallaba. Acá el mapa
 * se crea y se destruye en el mismo efecto, como corresponde a un sistema externo.
 */
export function ContenedorMapa({ center, zoom, className, alCrear, children, ...opciones }: Props) {
  const nodo = useRef<HTMLDivElement>(null);
  const [contexto, setContexto] = useState<LeafletContextInterface | null>(null);
  // Solo se usan al crear el mapa: después, el mapa maneja su propia posición.
  const inicial = useRef({ center, zoom, opciones });
  const avisarMapa = useEffectEvent((mapa: L.Map | null) => alCrear?.(mapa));

  useEffect(() => {
    const { center, zoom, opciones } = inicial.current;
    const mapa = L.map(nodo.current!, opciones).setView(center, zoom);
    // Sincroniza React con un sistema externo (Leaflet): el uso previsto de un efecto.
    setContexto(createLeafletContext(mapa));
    avisarMapa(mapa);
    return () => {
      avisarMapa(null);
      setContexto(null);
      mapa.remove();
    };
  }, []);

  return (
    <div ref={nodo} className={className}>
      {contexto && <LeafletContext value={contexto}>{children}</LeafletContext>}
    </div>
  );
}
