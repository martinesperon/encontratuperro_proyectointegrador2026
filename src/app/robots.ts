import type { MetadataRoute } from "next";
import { SITIO } from "@/lib/sitio";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/perro/*/cartel"] },
    sitemap: `${SITIO.url}/sitemap.xml`,
  };
}
