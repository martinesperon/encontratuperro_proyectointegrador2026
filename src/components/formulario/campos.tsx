import type { ReactNode } from "react";

export function Bloque({ numero, titulo, className = "", children }: { numero: number; titulo: string; className?: string; children: ReactNode }) {
  return (
    <fieldset className={`min-w-0 rounded-xl border-3 border-tinta bg-white px-4 pt-3 pb-2 ${className}`}>
      <legend className="-ml-1.5 flex items-center gap-2 bg-white px-1.5 font-titulo text-xl font-semibold">
        <span className="inline-grid size-7 place-items-center rounded-full border-2 border-tinta bg-rosa text-base">
          {numero}
        </span>
        {titulo}
      </legend>
      {children}
    </fieldset>
  );
}

export function MensajeError({ id, error }: { id: string; error?: string }) {
  if (!error) return null;
  return (
    <span id={id} className="error">
      {error}
    </span>
  );
}

/** Botones tipo segmento (radio) con el estilo de la maqueta: SÍ / NO, Chico / Mediano / Grande. */
export function Opciones({
  nombre,
  etiqueta,
  opciones,
  error,
  valorInicial,
}: {
  nombre: string;
  etiqueta: string;
  opciones: [string, string][];
  error?: string;
  valorInicial?: string;
}) {
  const idEtiqueta = `et-${nombre}`;
  return (
    <div role="radiogroup" aria-labelledby={idEtiqueta} aria-describedby={error ? `error-${nombre}` : undefined} className="mb-4 grid gap-1.5">
      <span id={idEtiqueta} className="etiqueta">
        {etiqueta}
      </span>
      <div className="flex flex-wrap gap-2">
        {opciones.map(([valor, texto]) => (
          <label key={valor} className="relative">
            <input
              type="radio"
              name={nombre}
              value={valor}
              defaultChecked={valorInicial === valor}
              className="peer absolute inset-0 cursor-pointer opacity-0"
            />
            <span
              className={`inline-block min-w-16 cursor-pointer rounded-lg border-2 bg-papel px-3.5 py-2 text-center font-extrabold transition peer-checked:bg-tinta peer-checked:text-white peer-checked:shadow-[2px_2px_0_var(--color-rosa)] peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-amarillo hover:bg-celeste-claro peer-checked:hover:bg-tinta ${
                error ? "border-error" : "border-tinta"
              }`}
            >
              {texto}
            </span>
          </label>
        ))}
      </div>
      <MensajeError id={`error-${nombre}`} error={error} />
    </div>
  );
}

export function Atajos({ opciones, alElegir }: { opciones: string[]; alElegir: (opcion: string) => void }) {
  return (
    <div className="-mt-1 mb-4 flex flex-wrap gap-1.5">
      {opciones.map((opcion) => (
        <button
          key={opcion}
          type="button"
          onClick={() => alElegir(opcion)}
          className="cursor-pointer rounded-full border-2 border-tinta bg-papel px-3 py-0.5 text-sm font-extrabold hover:bg-celeste-claro"
        >
          {opcion}
        </button>
      ))}
    </div>
  );
}
