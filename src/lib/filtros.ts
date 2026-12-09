import type { Estado, Tamano } from "@/db/schema";

export const POR_PAGINA = 12;

export type Filtros = {
  q: string;
  tamano: Tamano | null;
  collar: boolean | null;
  estado: Estado | "todos";
  orden: "recientes" | "antiguos";
  pagina: number;
};

type Parametros = Record<string, string | string[] | undefined>;

const primero = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/** Lee los filtros del listado desde la URL, ignorando valores inválidos. */
export function leerFiltros(params: Parametros): Filtros {
  const tamano = primero(params.tamano);
  const collar = primero(params.collar);
  const estado = primero(params.estado);
  const pagina = Number.parseInt(primero(params.pagina), 10);
  return {
    q: primero(params.q).trim().slice(0, 60),
    tamano: tamano === "chico" || tamano === "mediano" || tamano === "grande" ? tamano : null,
    collar: collar === "si" ? true : collar === "no" ? false : null,
    estado: estado === "reunido" || estado === "todos" ? estado : "buscando",
    orden: primero(params.orden) === "antiguos" ? "antiguos" : "recientes",
    pagina: Number.isFinite(pagina) && pagina > 0 ? pagina : 1,
  };
}

export function hayFiltros(f: Filtros): boolean {
  return Boolean(f.q || f.tamano || f.collar !== null || f.estado !== "buscando" || f.orden !== "recientes");
}

/** Arma la query string de los filtros (para paginación y enlaces). */
export function filtrosAQuery(f: Filtros, cambios: Partial<Filtros> = {}): string {
  const todo = { ...f, ...cambios };
  const params = new URLSearchParams();
  if (todo.q) params.set("q", todo.q);
  if (todo.tamano) params.set("tamano", todo.tamano);
  if (todo.collar !== null) params.set("collar", todo.collar ? "si" : "no");
  if (todo.estado !== "buscando") params.set("estado", todo.estado);
  if (todo.orden !== "recientes") params.set("orden", todo.orden);
  if (todo.pagina > 1) params.set("pagina", String(todo.pagina));
  const texto = params.toString();
  return texto ? `?${texto}` : "";
}
