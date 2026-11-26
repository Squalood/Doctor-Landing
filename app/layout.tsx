import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import AppProvider from "@/components/AppProvider";
import { getDoctor } from "@/lib/doctor";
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
  return {
    title: `${d.nombre} · Nefróloga`,
    description: bio,
    openGraph: { title: `${d.nombre} · Nefróloga`, description: bio, images: d.fotos.portada?.url ?? d.avatar ?? undefined },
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
