import { describe, expect, it } from "vitest";
import { codigoValido, generarCodigo, hashCodigo, LARGO_CODIGO } from "@/lib/codigos";
import { fechaCorta, tiempoDesde } from "@/lib/fechas";

describe("códigos de gestión", () => {
  it("genera códigos sin caracteres que se confunden", () => {
    for (let i = 0; i < 200; i++) {
      const codigo = generarCodigo();
      expect(codigo).toHaveLength(LARGO_CODIGO);
      expect(codigo).not.toMatch(/[01ILO]/);
    }
  });

  it("valida el código sin importar mayúsculas ni espacios", () => {
    const hash = hashCodigo("K7P2QX");
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(codigoValido(" k7p2qx ", hash)).toBe(true);
    expect(codigoValido("K7P2QY", hash)).toBe(false);
  });
});

describe("fechas", () => {
  it("muestra la fecha en formato argentino sin corrimientos de zona horaria", () => {
    expect(fechaCorta("2025-02-11")).toBe("11/02/2025");
  });

  it.each([
    ["2025-03-10", "hoy"],
    ["2025-03-09", "ayer"],
    ["2025-03-01", "hace 9 días"],
    ["2024-12-10", "hace 3 meses"],
    ["2023-03-10", "hace 2 años"],
  ])("%s → %s", (fecha, esperado) => {
    expect(tiempoDesde(fecha, "2025-03-10")).toBe(esperado);
  });
});
