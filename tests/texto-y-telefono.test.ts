import { describe, expect, it } from "vitest";
import { escaparLike, normalizar, textoDeBusqueda } from "@/lib/texto";
import { limpiarTelefono, telefonoLegible, urlWhatsapp } from "@/lib/telefono";

describe("normalizar", () => {
  it("quita acentos y pasa a minúsculas", () => {
    expect(normalizar("  Núñez, Villa Devoto ")).toBe("nunez, villa devoto");
  });
});

describe("escaparLike", () => {
  it("escapa los comodines de LIKE", () => {
    expect(escaparLike("100%_seguro\\")).toBe("100\\%\\_seguro\\\\");
  });
});

describe("textoDeBusqueda", () => {
  it("une zona, lugar y descripción normalizados", () => {
    expect(textoDeBusqueda({ zona: "CABA, Palermo", lugar: "Plaza Güemes", descripcion: "Perrita Negra" })).toBe(
      "caba, palermo plaza guemes perrita negra",
    );
  });
});

describe("limpiarTelefono", () => {
  it.each([
    ["11 4593-9431", "1145939431"],
    ["+54 9 11 4593 9431", "1145939431"],
    ["011 4593 9431", "1145939431"],
    ["(0351) 123-4567", "3511234567"],
  ])("%s → %s", (entrada, salida) => {
    expect(limpiarTelefono(entrada)).toBe(salida);
  });
});

describe("telefonoLegible y WhatsApp", () => {
  it("formatea números de AMBA", () => {
    expect(telefonoLegible("1145939431")).toBe("+54 11 4593-9431");
  });
  it("arma el enlace de WhatsApp con el 9 de celulares", () => {
    expect(urlWhatsapp("1145939431", "Hola")).toBe("https://wa.me/5491145939431?text=Hola");
  });
});
