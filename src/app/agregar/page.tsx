import type { Metadata } from "next";
import { FormularioPerro } from "@/components/formulario/formulario-perro";

export const metadata: Metadata = {
  title: "Agregar un perro",
  description: "Publicá un perro que encontraste: foto, lugar, fecha y tus datos de contacto.",
};

export default function Agregar() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 pb-12 sm:px-5">
      <header className="mb-8 text-center">
        <h1 className="titulo-pagina">Agregar un perro</h1>
        <p>Completá los datos del perro que encontraste. Los campos con * son obligatorios.</p>
      </header>
      <FormularioPerro />
    </div>
  );
}
