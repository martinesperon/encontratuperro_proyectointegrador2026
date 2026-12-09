"use client";

import "leaflet/dist/leaflet.css";
import type { LatLngBounds, Map as MapaLeaflet } from "leaflet";
import L from "leaflet";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Marker, Popup, TileLayer, useMapEvents } from "react-leaflet";
import { ContenedorMapa } from "./contenedor-mapa";
import { TAMANOS } from "@/lib/catalogos";
import { fechaCorta } from "@/lib/fechas";
import { urlFoto } from "@/lib/fotos-url";
import type { PerroEnMapa } from "@/lib/perros";
import { IconoBuscar, IconoMicrofono } from "../iconos";
import { BUENOS_AIRES, CAPA_OSM, iconoFoto } from "./comun";
import { buscarLugar } from "./geocodificacion";

type ReconocimientoVoz = {
  lang: string;
  start: () => void;
  onresult: (e: { results: { 0: { 0: { transcript: string } } } }) => void;
  onend: () => void;
  onerror: () => void;
};
type ConstructorVoz = new () => ReconocimientoVoz;

function SeguirLimites({ alMover }: { alMover: (b: LatLngBounds) => void }) {
  const mapa = useMapEvents({ moveend: () => alMover(mapa.getBounds()) });
  return null;
}

export default function MapaPerros({ perros }: { perros: PerroEnMapa[] }) {
  const [mapa, setMapa] = useState<MapaLeaflet | null>(null);
  const [limites, setLimites] = useState<LatLngBounds | null>(null);
  const [verReunidos, setVerReunidos] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [estado, setEstado] = useState("");
  const [escuchando, setEscuchando] = useState(false);
  const [Voz] = useState<ConstructorVoz | null>(() => {
    const w = window as unknown as { SpeechRecognition?: ConstructorVoz; webkitSpeechRecognition?: ConstructorVoz };
    return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
  });

  const iconos = useMemo(
    () => new Map(perros.map((p) => [p.id, iconoFoto(urlFoto(p.foto), p.estado === "reunido")])),
    [perros],
  );
  const visibles = useMemo(() => perros.filter((p) => verReunidos || p.estado !== "reunido"), [perros, verReunidos]);
  const enVista = limites ? visibles.filter((p) => limites.contains([p.lat, p.lng])) : visibles;

  // Al cargar, encuadrar todos los perros.
  useEffect(() => {
    if (!mapa || visibles.length === 0) return;
    mapa.fitBounds(L.latLngBounds(visibles.map((p) => [p.lat, p.lng])), { padding: [50, 50], maxZoom: 13 });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo la primera vez
  }, [mapa]);

  async function buscar(texto: string) {
    if (!texto.trim() || !mapa) return;
    setEstado(`Buscando «${texto}»…`);
    try {
      const lugar = (await buscarLugar(`${texto}, Buenos Aires`)) ?? (await buscarLugar(texto));
      if (!lugar) return setEstado(`No encontramos «${texto}». Probá con otro nombre.`);
      const [s, n, o, e] = lugar.boundingbox.map(Number);
      mapa.fitBounds([[s, o], [n, e]], { maxZoom: 15 });
      setEstado(`Mostrando: ${lugar.display_name.split(",").slice(0, 3).join(",")}`);
    } catch {
      setEstado("No se pudo buscar la zona. Revisá tu conexión.");
    }
  }

  const alEnviar = (e: FormEvent) => {
    e.preventDefault();
    void buscar(busqueda);
  };

  function escuchar() {
    if (!Voz) return;
    const rec = new Voz();
    rec.lang = "es-AR";
    rec.onresult = (e) => {
      const texto = e.results[0][0].transcript.replace(/\.$/, "");
      setBusqueda(texto);
      void buscar(texto);
    };
    rec.onend = () => setEscuchando(false);
    rec.onerror = () => setEstado("No pudimos escucharte. Probá escribiendo la zona.");
    setEscuchando(true);
    setEstado("Te escuchamos… decí el barrio o la localidad.");
    rec.start();
  }

  function cercaMio() {
    if (!navigator.geolocation) return setEstado("Tu navegador no permite obtener la ubicación.");
    setEstado("Buscando tu ubicación…");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        mapa?.setView([pos.coords.latitude, pos.coords.longitude], 14);
        setEstado("Mostrando los perros cerca tuyo.");
      },
      () => setEstado("No pudimos obtener tu ubicación."),
    );
  }

  return (
    <>
      <div className="mb-2 flex flex-wrap items-center gap-x-5 gap-y-3">
        <form
          role="search"
          onSubmit={alEnviar}
          className="flex max-w-md flex-[1_1_280px] items-center gap-2 rounded-full border-3 border-tinta bg-rosa py-1 pr-1.5 pl-4 focus-within:ring-3 focus-within:ring-amarillo"
        >
          <IconoBuscar />
          <label htmlFor="buscar-zona" className="sr-only">
            Buscar por zona
          </label>
          <input
            id="buscar-zona"
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por zona…"
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent py-2 font-bold outline-none placeholder:text-tinta/75"
          />
          {Voz && (
            <button
              type="button"
              onClick={escuchar}
              aria-label="Buscar por voz"
              title="Buscar por voz"
              className={`grid cursor-pointer place-items-center rounded-full p-2 ${escuchando ? "animate-pulse bg-tinta text-white" : "hover:bg-white/40"}`}
            >
              <IconoMicrofono />
            </button>
          )}
        </form>
        <label className="flex cursor-pointer items-center gap-2.5 font-extrabold">
          <input
            type="checkbox"
            checked={verReunidos}
            onChange={(e) => setVerReunidos(e.target.checked)}
            className="peer sr-only"
          />
          <span
            aria-hidden="true"
            className="relative h-7 w-12 rounded-full border-2 border-tinta bg-white transition peer-checked:bg-verde peer-focus-visible:ring-3 peer-focus-visible:ring-amarillo after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-tinta after:transition peer-checked:after:translate-x-5 peer-checked:after:bg-white"
          />
          Mostrar los que ya volvieron a casa
        </label>
        <button type="button" onClick={cercaMio} className="btn btn-mini">
          📍 Cerca mío
        </button>
      </div>
      <p aria-live="polite" className="mb-2 min-h-6">
        {estado}
      </p>

      <div className="h-[min(62vh,560px)] min-h-85 overflow-hidden rounded-xl border-3 border-tinta">
        <ContenedorMapa center={BUENOS_AIRES} zoom={11} alCrear={setMapa} className="h-full w-full">
          <TileLayer {...CAPA_OSM} />
          <SeguirLimites alMover={setLimites} />
          {visibles.map((p) => (
            <Marker
              key={p.id}
              position={[p.lat, p.lng]}
              icon={iconos.get(p.id)}
              title={`Perro encontrado en ${p.zona}`}
              alt={`Perro encontrado en ${p.zona}`}
            >
              <Popup>
                <div className="grid min-w-44 gap-1 font-sans font-bold">
                  <Image
                    src={urlFoto(p.foto)}
                    alt=""
                    width={200}
                    height={120}
                    className="h-30 w-full rounded-lg border-2 border-tinta object-cover"
                  />
                  <strong className="font-titulo text-base">{p.zona}</strong>
                  <span>
                    Encontrado el {fechaCorta(p.fechaEncontrado)} · {TAMANOS[p.tamano]}
                  </span>
                  {p.estado === "reunido" && <span>🏠 ¡Ya volvió a casa!</span>}
                  <Link href={`/perro/${p.id}`} className="btn btn-rosa btn-mini mt-1 text-tinta!">
                    Ver tarjeta
                  </Link>
                </div>
              </Popup>
            </Marker>
          ))}
        </ContenedorMapa>
      </div>

      <h2 className="mt-6 mb-3 text-xl">
        {enVista.length
          ? `${enVista.length} ${enVista.length === 1 ? "perro" : "perros"} en esta zona del mapa`
          : "Perros en esta zona del mapa"}
      </h2>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-3">
        {enVista.length === 0 && <li>No hay perros en esta parte del mapa. Alejá el zoom o buscá otra zona.</li>}
        {enVista.map((p) => (
          <li key={p.id}>
            <Link
              href={`/perro/${p.id}`}
              className="flex items-center gap-3 rounded-xl border-2 border-tinta bg-white p-2 hover:shadow-duro-sm"
            >
              <Image
                src={urlFoto(p.foto)}
                alt=""
                width={64}
                height={64}
                className="size-16 rounded-lg border-2 border-tinta object-cover"
              />
              <span>
                {p.zona}
                <small className="block font-semibold text-gris">
                  Encontrado el {fechaCorta(p.fechaEncontrado)}
                  {p.estado === "reunido" && " · 🏠 volvió a casa"}
                </small>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
