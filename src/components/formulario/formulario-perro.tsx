"use client";

import type { Map as MapaLeaflet } from "leaflet";
import { useRouter } from "next/navigation";
import { useRef, useState, useSyncExternalStore, useTransition, type FormEvent } from "react";
import { z } from "zod";
import { publicarPerro } from "@/app/acciones";
import { SEXOS, TAMANOS, ZONAS } from "@/lib/catalogos";
import { guardarCodigoLocal } from "@/lib/codigos-locales";
import { hoyEnArgentina } from "@/lib/fechas";
import { achicarFoto } from "@/lib/imagen-cliente";
import { esquemaPerro, formDataAObjeto, type CampoPerro } from "@/lib/validacion";
import { avisar } from "../avisos";
import { IconoFoto } from "../iconos";
import { SelectorUbicacion } from "../mapas";
import type { Punto } from "../mapas/selector-ubicacion";
import { barrioDe, buscarLugar } from "../mapas/geocodificacion";
import { Atajos, Bloque, MensajeError, Opciones } from "./campos";

type Errores = Partial<Record<CampoPerro, string>>;

const sinSuscripcion = () => () => {};
const CLASE_ENTRADA = "entrada";

export function FormularioPerro() {
  const router = useRouter();
  const [enviando, iniciarEnvio] = useTransition();
  const [errores, setErrores] = useState<Errores>({});
  const [punto, setPunto] = useState<Punto | null>(null);
  const [estadoMapa, setEstadoMapa] = useState("");
  const [previa, setPrevia] = useState<string | null>(null);
  const [arrastrando, setArrastrando] = useState(false);
  const [caracteres, setCaracteres] = useState(0);
  const hoy = useSyncExternalStore(sinSuscripcion, () => hoyEnArgentina(), () => undefined);

  const mapa = useRef<MapaLeaflet | null>(null);
  const zona = useRef<HTMLInputElement>(null);
  const lugar = useRef<HTMLInputElement>(null);
  const fecha = useRef<HTMLInputElement>(null);
  const dondeEsta = useRef<HTMLTextAreaElement>(null);
  const foto = useRef<HTMLInputElement>(null);

  const limpiarError = (campo: string) =>
    setErrores((e) => (campo in e ? Object.fromEntries(Object.entries(e).filter(([k]) => k !== campo)) : e));

  const propsError = (campo: CampoPerro) => ({
    "aria-invalid": Boolean(errores[campo]),
    "aria-describedby": errores[campo] ? `error-${campo}` : undefined,
  });

  // ---------------- Ubicación ----------------
  async function marcar(nuevo: Punto, { centrar = false, completarZona = true } = {}) {
    setPunto(nuevo);
    limpiarError("lat");
    if (centrar) mapa.current?.setView([nuevo.lat, nuevo.lng], 16);
    setEstadoMapa("✔ Ubicación marcada. Podés arrastrar el pin para ajustarla.");
    if (!completarZona || zona.current?.value.trim()) return;
    const datos = await barrioDe(nuevo.lat, nuevo.lng).catch(() => null);
    if (datos && zona.current && !zona.current.value.trim()) {
      zona.current.value = datos.zona;
      limpiarError("zona");
      if (lugar.current && !lugar.current.value.trim()) lugar.current.value = datos.calle;
    }
  }

  function usarMiUbicacion() {
    if (!navigator.geolocation) return setEstadoMapa("Tu navegador no permite obtener la ubicación.");
    setEstadoMapa("Buscando tu ubicación…");
    navigator.geolocation.getCurrentPosition(
      (pos) => void marcar({ lat: pos.coords.latitude, lng: pos.coords.longitude }, { centrar: true }),
      () => setEstadoMapa("No pudimos obtener tu ubicación. Marcá el punto tocando el mapa."),
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  }

  async function buscarDireccion() {
    const zonaTexto = (zona.current?.value ?? "").replace(/^CABA,/i, "Ciudad de Buenos Aires,").replace(/^Bs As,/i, "Buenos Aires,");
    const texto = [lugar.current?.value, zonaTexto].filter((t) => t?.trim()).join(", ");
    if (!texto) {
      setEstadoMapa("Escribí primero el barrio o la calle.");
      return zona.current?.focus();
    }
    setEstadoMapa(`Buscando «${texto}»…`);
    const resultado = await buscarLugar(texto).catch(() => null);
    if (!resultado) return setEstadoMapa("No encontramos esa dirección. Marcá el punto tocando el mapa.");
    void marcar({ lat: Number(resultado.lat), lng: Number(resultado.lon) }, { centrar: true, completarZona: false });
  }

  // ---------------- Foto ----------------
  function elegirFoto(archivos: FileList | null) {
    limpiarError("foto");
    const archivo = archivos?.[0];
    if (!archivo) return;
    if (!archivo.type.startsWith("image/")) {
      setErrores((e) => ({ ...e, foto: "El archivo tiene que ser una imagen." }));
      if (foto.current) foto.current.value = "";
      return;
    }
    if (previa) URL.revokeObjectURL(previa);
    setPrevia(URL.createObjectURL(archivo));
  }

  // ---------------- Envío ----------------
  function alEnviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);

    // Misma validación que en el servidor (esquema Zod compartido).
    const resultado = esquemaPerro.safeParse(formDataAObjeto(datos));
    if (!resultado.success) {
      const { fieldErrors } = z.flattenError(resultado.error);
      const nuevos = Object.fromEntries(Object.entries(fieldErrors).map(([k, v]) => [k, v?.[0]])) as Errores;
      setErrores(nuevos);
      const primero = Object.keys(nuevos)[0];
      e.currentTarget.querySelector<HTMLElement>(`[name="${primero}"]`)?.closest("fieldset")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    iniciarEnvio(async () => {
      const archivo = datos.get("foto");
      if (archivo instanceof File) datos.set("foto", await achicarFoto(archivo));
      const respuesta = await publicarPerro(null, datos);
      if (respuesta.ok) {
        guardarCodigoLocal(respuesta.id, respuesta.codigo);
        router.push(`/perro/${respuesta.id}?publicado=1`);
      } else {
        setErrores(respuesta.errores);
        avisar(respuesta.mensaje, "error");
      }
    });
  }

  return (
    <form
      noValidate
      onSubmit={alEnviar}
      onInput={(e) => limpiarError((e.target as HTMLInputElement).name)}
      className="panel grid gap-5 lg:grid-cols-6"
    >
      {/* 1. Dónde */}
      <Bloque numero={1} titulo="¿Dónde lo encontraste?" className="lg:col-span-6">
        <div className="grid items-start gap-x-4 sm:grid-cols-2">
          <label className="mb-4 grid gap-1">
            <span className="etiqueta">Barrio o localidad *</span>
            <input
              ref={zona}
              name="zona"
              list="lista-zonas"
              required
              maxLength={80}
              placeholder="Ej.: CABA, Villa Devoto"
              autoComplete="off"
              className={CLASE_ENTRADA}
              {...propsError("zona")}
            />
            <MensajeError id="error-zona" error={errores.zona} />
          </label>
          <label className="mb-4 grid gap-1">
            <span className="etiqueta">Calle, esquina o referencia</span>
            <input ref={lugar} name="lugar" maxLength={160} placeholder="Ej.: Av. Beiró y Bahía Blanca" className={CLASE_ENTRADA} />
          </label>
        </div>
        <datalist id="lista-zonas">
          {ZONAS.map((z) => (
            <option key={z} value={z} />
          ))}
        </datalist>

        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="ayuda">📍 Marcá en el mapa el punto exacto (tocá o arrastrá el pin).</span>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={buscarDireccion} className="btn btn-mini">
              Buscar dirección
            </button>
            <button type="button" onClick={usarMiUbicacion} className="btn btn-mini">
              Usar mi ubicación
            </button>
          </div>
        </div>
        <div className="h-72 overflow-hidden rounded-xl border-2 border-tinta" aria-label="Mapa para marcar dónde encontraste al perro">
          <SelectorUbicacion punto={punto} alCambiar={(p) => void marcar(p)} alCrear={(m) => (mapa.current = m)} />
        </div>
        <p aria-live="polite" className="ayuda mt-1 mb-2 min-h-5">
          {errores.lat ? <span className="error">{errores.lat}</span> : estadoMapa}
        </p>
        <input type="hidden" name="lat" value={punto?.lat.toFixed(6) ?? ""} />
        <input type="hidden" name="lng" value={punto?.lng.toFixed(6) ?? ""} />
      </Bloque>

      {/* 2. Cuándo */}
      <Bloque numero={2} titulo="¿Cuándo lo encontraste?" className="lg:col-span-2">
        <label className="mb-4 grid gap-1">
          <span className="etiqueta">Fecha *</span>
          <input ref={fecha} type="date" name="fechaEncontrado" required max={hoy} className={CLASE_ENTRADA} {...propsError("fechaEncontrado")} />
          <MensajeError id="error-fechaEncontrado" error={errores.fechaEncontrado} />
        </label>
        <Atajos
          opciones={["Hoy", "Ayer", "Anteayer"]}
          alElegir={(opcion) => {
            const dias = ["Hoy", "Ayer", "Anteayer"].indexOf(opcion);
            const dia = new Date(Date.now() - dias * 86_400_000);
            if (fecha.current) fecha.current.value = hoyEnArgentina(dia);
            limpiarError("fechaEncontrado");
          }}
        />
      </Bloque>

      {/* 3. Dónde está ahora */}
      <Bloque numero={3} titulo="¿Dónde está el perro ahora?" className="lg:col-span-4">
        <label className="mb-4 grid gap-1">
          <span className="sr-only">Dónde está ahora *</span>
          <textarea
            ref={dondeEsta}
            name="dondeEsta"
            rows={3}
            required
            maxLength={200}
            placeholder="Ej.: Sigue en la calle, está en mi casa, lo llevé a una veterinaria…"
            className={`${CLASE_ENTRADA} resize-y`}
            {...propsError("dondeEsta")}
          />
          <MensajeError id="error-dondeEsta" error={errores.dondeEsta} />
        </label>
        <Atajos
          opciones={["Sigue en la calle", "Está en mi casa", "Lo llevé a una veterinaria", "Está en un refugio"]}
          alElegir={(opcion) => {
            if (dondeEsta.current) {
              dondeEsta.current.value = `${opcion}. `;
              dondeEsta.current.focus();
            }
            limpiarError("dondeEsta");
          }}
        />
      </Bloque>

      {/* 4. Descripción */}
      <Bloque numero={4} titulo="Descripción del perro" className="lg:col-span-3">
        <label className="mb-4 grid gap-1">
          <span className="sr-only">Descripción *</span>
          <textarea
            name="descripcion"
            rows={5}
            required
            maxLength={600}
            onChange={(e) => setCaracteres(e.target.value.length)}
            placeholder="Color del pelaje, alguna raza parecida, si está herido, señas particulares…"
            className={`${CLASE_ENTRADA} resize-y`}
            {...propsError("descripcion")}
          />
          {errores.descripcion ? (
            <MensajeError id="error-descripcion" error={errores.descripcion} />
          ) : (
            <span className="ayuda">{caracteres}/600</span>
          )}
        </label>
        <Opciones nombre="tamano" etiqueta="Tamaño *" opciones={Object.entries(TAMANOS)} error={errores.tamano} />
        <Opciones nombre="sexo" etiqueta="Sexo" opciones={Object.entries(SEXOS)} valorInicial="no_se" />
      </Bloque>

      {/* 5. Datos extra */}
      <Bloque numero={5} titulo="Datos extra" className="lg:col-span-3">
        <Opciones nombre="collar" etiqueta="¿Tiene collar? *" opciones={[["si", "SÍ"], ["no", "NO"]]} error={errores.collar} />
        <Opciones nombre="sociable" etiqueta="¿Es sociable? *" opciones={[["si", "SÍ"], ["no", "NO"]]} error={errores.sociable} />
        <p className="mb-3 rounded-lg bg-celeste-claro px-3 py-2 text-sm font-semibold">
          💡 Si tiene chapita, ¡fijate si tiene un teléfono! Y cualquier veterinaria puede leer gratis si tiene microchip.
        </p>
      </Bloque>

      {/* 6. Foto */}
      <Bloque numero={6} titulo="Foto del perro *" className="lg:col-span-3">
        <label
          onDragEnter={() => setArrastrando(true)}
          onDragLeave={() => setArrastrando(false)}
          onDrop={() => setArrastrando(false)}
          className={`relative mb-1 grid min-h-56 cursor-pointer place-items-center overflow-hidden rounded-xl border-3 border-dashed text-center transition ${
            errores.foto ? "border-error bg-red-50" : "border-tinta bg-celeste-claro"
          } ${arrastrando ? "bg-[#c9edfd]" : "hover:bg-[#c9edfd]"}`}
        >
          {/* El input cubre toda la zona: así también se puede soltar una foto arrastrándola. */}
          <input
            ref={foto}
            type="file"
            name="foto"
            accept="image/jpeg,image/png,image/webp,image/heic"
            required
            onChange={(e) => elegirFoto(e.target.files)}
            className="absolute inset-0 z-10 cursor-pointer opacity-0"
            {...propsError("foto")}
          />
          {previa && (
            // eslint-disable-next-line @next/next/no-img-element -- vista previa local (blob:)
            <img src={previa} alt="Vista previa de la foto" className="absolute inset-0 size-full bg-tinta object-contain" />
          )}
          <span
            className={`pointer-events-none grid justify-items-center gap-1 p-4 ${
              previa ? "absolute bottom-2.5 rounded-full border-2 border-tinta bg-white px-4 py-1" : ""
            }`}
          >
            {!previa && <IconoFoto className="size-12" />}
            <strong>{previa ? "Cambiar foto" : "Adjuntar imagen del perro"}</strong>
            {!previa && <small className="ayuda">Arrastrala acá o tocá para elegirla · JPG, PNG o WEBP</small>}
          </span>
        </label>
        {errores.foto ? (
          <MensajeError id="error-foto" error={errores.foto} />
        ) : (
          <span className="ayuda">Una foto clara, de cuerpo entero y con buena luz ayuda muchísimo.</span>
        )}
      </Bloque>

      {/* 7. Contacto */}
      <Bloque numero={7} titulo="Tus datos de contacto" className="lg:col-span-3">
        <label className="mb-4 grid gap-1">
          <span className="etiqueta">Nombre *</span>
          <input
            name="contactoNombre"
            required
            maxLength={60}
            autoComplete="given-name"
            placeholder="Tu nombre"
            className={CLASE_ENTRADA}
            {...propsError("contactoNombre")}
          />
          <MensajeError id="error-contactoNombre" error={errores.contactoNombre} />
        </label>
        <label className="mb-4 grid gap-1">
          <span className="etiqueta">Celular *</span>
          <span
            className={`flex items-center rounded-xl border-2 bg-white pl-3.5 focus-within:border-celeste-oscuro focus-within:ring-3 focus-within:ring-celeste/50 ${
              errores.contactoTelefono ? "border-error bg-red-50" : "border-tinta"
            }`}
          >
            <span className="border-r-2 border-neutral-300 pr-2 font-extrabold">+54</span>
            <input
              type="tel"
              name="contactoTelefono"
              required
              inputMode="tel"
              maxLength={20}
              autoComplete="tel-national"
              placeholder="11 4593 9431"
              className="min-w-0 flex-1 bg-transparent px-3 py-2.5 font-semibold outline-none placeholder:text-neutral-400"
              {...propsError("contactoTelefono")}
            />
          </span>
          {errores.contactoTelefono ? (
            <MensajeError id="error-contactoTelefono" error={errores.contactoTelefono} />
          ) : (
            <span className="ayuda">Con característica, sin 0 ni 15. Se va a mostrar en la publicación.</span>
          )}
        </label>
      </Bloque>

      <div className="grid justify-items-center gap-2.5 pt-2 text-center lg:col-span-6">
        <button type="submit" disabled={enviando} className="btn btn-rosa btn-grande min-w-64 text-2xl">
          {enviando ? "Subiendo…" : "Subir perro"}
        </button>
        <p className="ayuda max-w-[52ch]">
          Al publicar vas a recibir un <strong>código de gestión</strong> para marcar al perro como encontrado o borrar
          la publicación.
        </p>
      </div>
    </form>
  );
}
