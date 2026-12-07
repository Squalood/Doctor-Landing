import type { MetadataRoute } from "next";
import { PAGINAS_PUBLICAS, SITE_URL } from "@/lib/sitio";

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGINAS_PUBLICAS.map((ruta) => ({
    url: ruta === "/" ? SITE_URL : `${SITE_URL}${ruta}`,
    changeFrequency: "monthly",
    priority: ruta === "/" ? 1 : ruta === "/horario" ? 0.5 : 0.8,
  }));
}
