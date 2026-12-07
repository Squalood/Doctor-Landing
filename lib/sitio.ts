// Datos del sitio publicado que usan el SEO (sitemap, robots, enlaces canónicos y datos estructurados).
import type { Metadata } from "next";

/** Dirección pública del sitio, sin "/" al final. La dirección sin "www" redirige a esta. */
export const SITE_URL = "https://www.drakareniracheta.com";

/** Consultorio (escrito a mano; ver PENDIENTES, sección 2). */
export const CONSULTORIO = {
  nombre: "Consultorio 631",
  hospital: "Hospital Star Médica",
  ciudad: "Ciudad Juárez",
  estado: "Chihuahua",
  pais: "MX",
} as const;

/** Páginas con contenido propio que deben aparecer en buscadores. */
export const PAGINAS_PUBLICAS = ["/", "/creatinina", "/cateter", "/horario"] as const;

/**
 * Páginas con datos de ejemplo o de un paciente (cita, chat, Mi Atención, Mi Control):
 * se pueden visitar, pero no deben salir en buscadores.
 */
export const NO_INDEXAR = { index: false, follow: true } as const;

/** Imagen para redes que genera app/opengraph-image.tsx. */
const IMAGEN_REDES = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Dra. Ana Karen Ramírez Iracheta, nefróloga en Ciudad Juárez",
};

/**
 * Metadata de una página pública: título, descripción, enlace canónico y vista previa en redes.
 * Next.js reemplaza `openGraph` completo si una página lo define (y con él la imagen del layout),
 * por eso se repiten type, locale y la imagen.
 */
export function metadataPagina({ titulo, descripcion, ruta }: { titulo: string; descripcion: string; ruta: string }): Metadata {
  return {
    title: titulo,
    description: descripcion,
    alternates: { canonical: ruta },
    openGraph: { type: "website", locale: "es_MX", url: ruta, title: titulo, description: descripcion, images: [IMAGEN_REDES] },
    twitter: { card: "summary_large_image", title: titulo, description: descripcion, images: [IMAGEN_REDES] },
  };
}

/** Quita parámetros de rastreo de un enlace (p. ej. "?igsh=..." de Instagram). */
export function sinRastreo(url: string) {
  try {
    const u = new URL(url);
    u.search = "";
    u.hash = "";
    return u.toString();
  } catch {
    return url;
  }
}
