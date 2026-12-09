"use client";

import Link from "next/link";
import { useActionState, useId, useState } from "react";
import { eliminarPerro, marcarReunido, type EstadoGestion } from "@/app/acciones";
import { leerCodigoLocal } from "@/lib/codigos-locales";
import { avisar } from "../avisos";
import { Dialogo } from "../dialogo";
import { IconoEnlace } from "../iconos";

type Props = {
  id: string;
  zona: string;
  reunido: boolean;
  mapsUrl: string;
  contacto: { nombre: string; telefono: string; telUrl: string };
};

export function AccionesPerro({ id, zona, reunido, mapsUrl, contacto }: Props) {
  const [dialogo, setDialogo] = useState<"reunido" | "eliminar" | null>(null);

  const compartir = async () => {
    const url = window.location.href.split("?")[0];
    const titulo = `¿Lo conocés? Perro encontrado en ${zona}`;
    if (navigator.share) {
      await navigator.share({ title: titulo, text: titulo, url }).catch(() => undefined);
    } else {
      await navigator.clipboard.writeText(url);
      avisar("¡Link copiado! Pegalo en tus redes o grupos del barrio.");
    }
  };

  return (
    <>
      <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-chico w-full">
        📍 Ir a Google Maps
      </a>
      <button type="button" onClick={compartir} className="btn btn-chico w-full">
        <IconoEnlace /> Compartir link
      </button>
      <Link href={`/perro/${id}/cartel`} className="btn btn-chico w-full">
        🖨️ Imprimir cartel
      </Link>
      {!reunido && (
        <button
          type="button"
          onClick={() => setDialogo("reunido")}
          className="btn btn-rosa mt-1 w-full rounded-xl! py-4 text-lg"
        >
          ¿Este perro ya fue encontrado?
        </button>
      )}
      <button
        type="button"
        onClick={() => setDialogo("eliminar")}
        className="cursor-pointer self-center text-sm font-extrabold text-gris underline underline-offset-3"
      >
        Eliminar publicación
      </button>

      <Dialogo abierto={dialogo === "reunido"} alCerrar={() => setDialogo(null)} titulo="¿Volvió a casa? 🏠">
        <p className="mb-2">
          Si sos quien publicó este perro, ingresá el código de gestión que te dimos al publicarlo. La tarjeta va a
          quedar marcada como <strong>reunido</strong>.
        </p>
        <p className="ayuda mb-4">
          ¿Sos el dueño? Comunicate con <strong>{contacto.nombre}</strong> al{" "}
          <a className="enlace" href={contacto.telUrl}>
            {contacto.telefono}
          </a>{" "}
          para que lo marque.
        </p>
        {dialogo === "reunido" && (
          <FormularioCodigo id={id} accion={marcarReunido} textoBoton="Marcar como reunido" claseBoton="btn-rosa" />
        )}
      </Dialogo>

      <Dialogo abierto={dialogo === "eliminar"} alCerrar={() => setDialogo(null)} titulo="Eliminar publicación">
        <p className="mb-4">
          Esta acción no se puede deshacer. Si el perro volvió con su familia, te recomendamos{" "}
          <strong>marcarlo como reunido</strong>: ¡las historias felices animan a otros!
        </p>
        {dialogo === "eliminar" && (
          <FormularioCodigo id={id} accion={eliminarPerro} textoBoton="Eliminar definitivamente" claseBoton="btn-negro" />
        )}
      </Dialogo>
    </>
  );
}

type AccionGestion = (id: string, previo: EstadoGestion, formData: FormData) => Promise<EstadoGestion>;

function FormularioCodigo(props: { id: string; accion: AccionGestion; textoBoton: string; claseBoton: string }) {
  const [estado, accion, enviando] = useActionState(props.accion.bind(null, props.id), null);
  const idError = useId();
  // Se monta al abrir el diálogo (solo en el navegador): el código se completa
  // solo si este navegador fue el que publicó el perro.
  const [codigo, setCodigo] = useState(() => leerCodigoLocal(props.id));

  return (
    <form action={accion} className="grid gap-3">
      <label className="grid gap-1">
        <span className="etiqueta">Código de gestión</span>
        <input
          name="codigo"
          required
          maxLength={8}
          value={codigo}
          onChange={(e) => setCodigo(e.target.value.toUpperCase())}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="Ej.: K7P2QX"
          aria-invalid={Boolean(estado?.error)}
          aria-describedby={idError}
          className="entrada font-mono text-xl tracking-[0.3em]"
        />
      </label>
      <p id={idError} role="alert" className="error min-h-5">
        {estado?.error}
      </p>
      <button type="submit" disabled={enviando} className={`btn ${props.claseBoton} justify-self-start`}>
        {enviando ? "Verificando…" : props.textoBoton}
      </button>
    </form>
  );
}
