"use client";

import { useActionState, useEffect, useState, type ReactNode } from "react";
import { enviarSugerencia, type EstadoSugerencia } from "@/app/acciones";
import { avisar } from "./avisos";
import { Dialogo } from "./dialogo";

const EVENTO = "abrir-sugerencia";

export function BotonSugerencia({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(EVENTO))}>
      {children}
    </button>
  );
}

/** Diálogo único de sugerencias, montado una vez en el layout. */
export function DialogoSugerencias() {
  const [abierto, setAbierto] = useState(false);
  const [estado, accion, enviando] = useActionState(async (previo: EstadoSugerencia, datos: FormData) => {
    datos.set("pagina", window.location.pathname);
    const respuesta = await enviarSugerencia(previo, datos);
    if (respuesta?.ok) {
      setAbierto(false);
      avisar(respuesta.mensaje);
      return null; // el formulario se vacía solo (React lo resetea tras la acción)
    }
    return respuesta;
  }, null);

  useEffect(() => {
    const abrir = () => setAbierto(true);
    window.addEventListener(EVENTO, abrir);
    return () => window.removeEventListener(EVENTO, abrir);
  }, []);

  return (
    <Dialogo abierto={abierto} alCerrar={() => setAbierto(false)} titulo="Dejanos tu sugerencia 💡">
      <p className="ayuda mb-4">¿Qué podemos mejorar? Todas las ideas suman.</p>
      <form
        action={accion}
        className="grid gap-4"
      >
        <div aria-hidden="true" className="absolute -left-[9999px]">
          <label>
            Web <input name="web" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        <label className="grid gap-1">
          <span className="etiqueta">Tu sugerencia *</span>
          <textarea
            name="mensaje"
            rows={4}
            required
            minLength={5}
            maxLength={1000}
            placeholder="Me gustaría que el sitio..."
            className="entrada resize-y"
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1">
            <span className="etiqueta">
              Nombre <small className="font-semibold text-gris">(opcional)</small>
            </span>
            <input name="nombre" maxLength={60} autoComplete="name" className="entrada" />
          </label>
          <label className="grid gap-1">
            <span className="etiqueta">
              Email <small className="font-semibold text-gris">(opcional)</small>
            </span>
            <input name="email" type="email" maxLength={120} autoComplete="email" className="entrada" />
          </label>
        </div>
        <p role="status" aria-live="polite" className="error min-h-5">
          {estado && !estado.ok ? estado.mensaje : ""}
        </p>
        <button type="submit" disabled={enviando} className="btn btn-rosa justify-self-start">
          {enviando ? "Enviando…" : "Enviar sugerencia"}
        </button>
      </form>
    </Dialogo>
  );
}
