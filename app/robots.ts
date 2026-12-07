import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/sitio";

export default function robots(): MetadataRoute.Robots {
  return {
    // Las páginas de datos de ejemplo no se bloquean aquí: llevan "noindex" en su metadata,
    // y Google tiene que poder visitarlas para leerlo.
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
