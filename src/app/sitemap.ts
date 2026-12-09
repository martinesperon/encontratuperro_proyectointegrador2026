import type { MetadataRoute } from "next";
import { NAVEGACION, SITIO } from "@/lib/sitio";

export default function sitemap(): MetadataRoute.Sitemap {
  return NAVEGACION.map(({ href }) => ({
    url: `${SITIO.url}${href === "/" ? "" : href}`,
    changeFrequency: href === "/" || href === "/mapa" ? "hourly" : "monthly",
    priority: href === "/" ? 1 : 0.6,
  }));
}
