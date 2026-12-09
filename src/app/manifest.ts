import type { MetadataRoute } from "next";
import { SITIO } from "@/lib/sitio";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITIO.nombre,
    short_name: "Encontrá tu perro",
    description: SITIO.descripcion,
    lang: "es-AR",
    start_url: "/",
    display: "standalone",
    background_color: "#16b9f5",
    theme_color: "#16b9f5",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
