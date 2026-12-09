"use client";

import "leaflet/dist/leaflet.css";
import { Marker, TileLayer } from "react-leaflet";
import { ContenedorMapa } from "./contenedor-mapa";
import { CAPA_OSM, iconoPin } from "./comun";

export default function MiniMapa({ lat, lng }: { lat: number; lng: number }) {
  return (
    <ContenedorMapa
      center={[lat, lng]}
      zoom={15}
      scrollWheelZoom={false}
      zoomControl={false}
      className="h-full w-full"
    >
      <TileLayer {...CAPA_OSM} />
      <Marker position={[lat, lng]} icon={iconoPin} keyboard={false} />
    </ContenedorMapa>
  );
}
