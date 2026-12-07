import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import AppProvider from "@/components/AppProvider";
import { getDoctor } from "@/lib/doctor";
import { CONSULTORIO, SITE_URL } from "@/lib/sitio";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const d = await getDoctor(); // misma petición que el layout (Next.js la deduplica)
  const bio = d.bio.length > 160 ? d.bio.slice(0, 157).trimEnd() + "…" : d.bio;
  const titulo = `${d.nombre} · Nefróloga en ${CONSULTORIO.ciudad}`;
  // La imagen para redes la genera app/opengraph-image.tsx (1200×630) y Next.js la agrega sola.
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: titulo, template: `%s · ${d.nombre}` },
    description: bio,
    // El enlace canónico va en cada página (metadataPagina): si se pone aquí, lo heredan todas.
    openGraph: { type: "website", locale: "es_MX", siteName: d.nombre, title: titulo, description: bio },
    twitter: { card: "summary_large_image", title: titulo, description: bio },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const doctor = await getDoctor();
  return (
    <html lang="es" className={jakarta.variable}>
      <body>
        <AppProvider doctor={doctor}>{children}</AppProvider>
      </body>
    </html>
  );
}
