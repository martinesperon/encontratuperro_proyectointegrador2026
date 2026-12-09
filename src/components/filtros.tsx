"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, type FormEvent } from "react";
import { TAMANOS } from "@/lib/catalogos";
import { filtrosAQuery, hayFiltros, leerFiltros, type Filtros } from "@/lib/filtros";
import { IconoBuscar } from "./iconos";

const claseSelect =
  "w-full cursor-pointer appearance-none rounded-xl border-2 border-tinta bg-papel bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%23151515' stroke-width='2.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E\")] bg-[right_0.7rem_center] bg-no-repeat py-2 pr-8 pl-3 font-bold";

/** Filtros del listado: actualizan la URL y se aplican al cambiar cada opción. */
export function FiltrosListado({ filtros }: { filtros: Filtros }) {
  const router = useRouter();
  const formulario = useRef<HTMLFormElement>(null);
  const enviar = () => formulario.current?.requestSubmit();

  // Con JavaScript: navegamos sin recargar y con una URL limpia (sin campos vacíos).
  // Sin JavaScript: el formulario hace un GET normal a "/".
  const alEnviar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const datos = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    router.push(`/${filtrosAQuery(leerFiltros(datos))}`, { scroll: false });
  };

  const select = (nombre: string, etiqueta: string, valor: string, opciones: [string, string][]) => (
    <label className="grid gap-0.5 text-sm">
      <span className="pl-1">{etiqueta}</span>
      <select name={nombre} defaultValue={valor} onChange={enviar} className={claseSelect}>
        {opciones.map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <form
      ref={formulario}
      action="/"
      role="search"
      onSubmit={alEnviar}
      className="caja grid gap-3 p-4 lg:grid-cols-[1fr_2.2fr_auto] lg:items-end"
    >
      <label className="flex items-center gap-2 rounded-full border-3 border-tinta bg-white py-1 pr-2 pl-4 focus-within:ring-3 focus-within:ring-amarillo">
        <IconoBuscar />
        <span className="sr-only">Buscar por zona</span>
        <input
          type="search"
          name="q"
          defaultValue={filtros.q}
          placeholder="Buscar por zona, barrio o descripción…"
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent py-2 font-bold outline-none"
        />
      </label>
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        {select("tamano", "Tamaño", filtros.tamano ?? "", [["", "Todos"], ...Object.entries(TAMANOS)])}
        {select("collar", "Collar", filtros.collar === null ? "" : filtros.collar ? "si" : "no", [
          ["", "Indistinto"],
          ["si", "Con collar"],
          ["no", "Sin collar"],
        ])}
        {select("estado", "Estado", filtros.estado, [
          ["buscando", "Sin familia aún"],
          ["reunido", "Ya en casa"],
          ["todos", "Todos"],
        ])}
        {select("orden", "Orden", filtros.orden, [
          ["recientes", "Más recientes"],
          ["antiguos", "Más antiguos"],
        ])}
      </div>
      <div className="flex items-center gap-4">
        <button type="submit" className="btn btn-negro btn-chico">
          Buscar
        </button>
        {hayFiltros(filtros) && (
          <Link href="/" scroll={false} className="enlace">
            Limpiar filtros
          </Link>
        )}
      </div>
    </form>
  );
}
