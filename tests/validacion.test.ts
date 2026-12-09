import { describe, expect, it } from "vitest";
import { z } from "zod";
import { hoyEnArgentina } from "@/lib/fechas";
import { esquemaPerro, esquemaSugerencia } from "@/lib/validacion";

const foto = new File([new Uint8Array(1024)], "perro.jpg", { type: "image/jpeg" });

const valido = {
  zona: "CABA, Villa Devoto",
  lugar: "Av. Beiró",
  fechaEncontrado: "2025-05-21",
  dondeEsta: "Está en mi casa",
  descripcion: "Perro mediano, marrón claro, con collar rojo.",
  tamano: "mediano",
  sexo: "macho",
  collar: "si",
  sociable: "no",
  lat: "-34.6",
  lng: "-58.51",
  contactoNombre: "Lucía",
  contactoTelefono: "+54 9 11 2345-6789",
  foto,
};

describe("esquemaPerro", () => {
  it("acepta una publicación completa y normaliza los datos", () => {
    const datos = esquemaPerro.parse(valido);
    expect(datos.collar).toBe(true);
    expect(datos.sociable).toBe(false);
    expect(datos.lat).toBe(-34.6);
    expect(datos.contactoTelefono).toBe("1123456789");
  });

  it("la ubicación en el mapa es opcional y el sexo tiene valor por defecto", () => {
    const datos = esquemaPerro.parse({ ...valido, lat: "", lng: "", sexo: "otro" });
    expect(datos.lat).toBeNull();
    expect(datos.sexo).toBe("no_se");
  });

  it("rechaza fechas futuras, teléfonos cortos y archivos que no son imágenes", () => {
    const manana = hoyEnArgentina(new Date(Date.now() + 2 * 86_400_000));
    const resultado = esquemaPerro.safeParse({
      ...valido,
      fechaEncontrado: manana,
      contactoTelefono: "1234",
      foto: new File(["hola"], "nota.txt", { type: "text/plain" }),
      lat: "40.7", // Nueva York
    });
    expect(resultado.success).toBe(false);
    const errores = z.flattenError(resultado.error!).fieldErrors;
    expect(Object.keys(errores).sort()).toEqual(["contactoTelefono", "fechaEncontrado", "foto", "lat"]);
  });

  it("pide los campos obligatorios", () => {
    const resultado = esquemaPerro.safeParse({});
    expect(resultado.success).toBe(false);
    const errores = z.flattenError(resultado.error!).fieldErrors;
    for (const campo of ["zona", "fechaEncontrado", "dondeEsta", "descripcion", "tamano", "collar", "sociable", "foto"]) {
      expect(errores).toHaveProperty(campo);
    }
  });
});

describe("esquemaSugerencia", () => {
  it("rechaza a los bots que completan el campo trampa", () => {
    expect(esquemaSugerencia.safeParse({ mensaje: "Buenísima la página", web: "spam" }).success).toBe(false);
    expect(esquemaSugerencia.safeParse({ mensaje: "Buenísima la página", email: "" }).success).toBe(true);
  });
});
