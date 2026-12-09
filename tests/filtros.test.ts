import { describe, expect, it } from "vitest";
import { filtrosAQuery, hayFiltros, leerFiltros } from "@/lib/filtros";

describe("filtros del listado", () => {
  it("usa valores por defecto e ignora valores inválidos", () => {
    const filtros = leerFiltros({ tamano: "gigante", collar: "quizas", pagina: "-3", estado: "x" });
    expect(filtros).toEqual({ q: "", tamano: null, collar: null, estado: "buscando", orden: "recientes", pagina: 1 });
    expect(hayFiltros(filtros)).toBe(false);
    expect(filtrosAQuery(filtros)).toBe("");
  });

  it("ida y vuelta entre la URL y los filtros", () => {
    const filtros = leerFiltros({ q: " devoto ", tamano: "chico", collar: "no", estado: "todos", pagina: "2" });
    expect(hayFiltros(filtros)).toBe(true);
    const query = filtrosAQuery(filtros);
    expect(query).toBe("?q=devoto&tamano=chico&collar=no&estado=todos&pagina=2");
    expect(leerFiltros(Object.fromEntries(new URLSearchParams(query)))).toEqual(filtros);
  });

  it("cambia de página conservando el resto", () => {
    const filtros = leerFiltros({ tamano: "grande" });
    expect(filtrosAQuery(filtros, { pagina: 3 })).toBe("?tamano=grande&pagina=3");
  });
});
