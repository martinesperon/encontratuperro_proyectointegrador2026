"use client";

import "leaflet/dist/leaflet.css";
import type { LatLngExpression, Map as MapaLeaflet } from "leaflet";
import { useState } from "react";
import { Marker, TileLayer, useMapEvents } from "react-leaflet";
import { ContenedorMapa } from "./contenedor-mapa";
import { BUENOS_AIRES, CAPA_OSM, iconoPin } from "./comun";

export type Punto = { lat: number; lng: number };

type Props = {
  punto: Punto | null;
  alCambiar: (punto: Punto) => void;
  alCrear: (mapa: MapaLeaflet | null) => void;
};

function ClicEnMapa({ alCambiar }: { alCambiar: Props["alCambiar"] }) {
  useMapEvents({ click: (e) => alCambiar({ lat: e.latlng.lat, lng: e.latlng.lng }) });
  return null;
}

/** Mapa del formulario: tocar o arrastrar el pin marca dónde se encontró al perro. */
export default function SelectorUbicacion({ punto, alCambiar, alCrear }: Props) {
  const [centroInicial] = useState<LatLngExpression>(() => (punto ? [punto.lat, punto.lng] : BUENOS_AIRES));
  return (
    <ContenedorMapa
      center={centroInicial}
      zoom={punto ? 16 : 11}
      scrollWheelZoom={false}
      alCrear={alCrear}
      className="h-full w-full"
    >
      <TileLayer {...CAPA_OSM} />
      <ClicEnMapa alCambiar={alCambiar} />
      {punto && (
        <Marker
          position={[punto.lat, punto.lng]}
          icon={iconoPin}
          draggable
          eventHandlers={{
            dragend: (e) => {
              const { lat, lng } = e.target.getLatLng();
              alCambiar({ lat, lng });
            },
          }}
        />
      )}
    </ContenedorMapa>
  );
}
