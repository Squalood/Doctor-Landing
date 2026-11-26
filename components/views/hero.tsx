import type { ReactNode } from "react";
import type { Foto } from "@/lib/doctor";
import { cn } from "@/lib/utils";

/**
 * Foto grande de cabecera en páginas de detalle (viene del CMS).
 * El encuadre usa el punto focal del CMS si existe; si no, `position`.
 * Sin foto se deja el fondo neutro.
 */
export function HeroImage({ foto, alt, position, height = "h-62.5" }: { foto: Foto | null; alt: string; position: string; height?: string }) {
  return (
    <div className={cn("overflow-hidden bg-muted lg:mt-4 lg:rounded-3xl", height, "lg:h-105")}>
      {foto && <img src={foto.url} alt={foto.alt ?? alt} className="size-full object-cover" style={{ objectPosition: foto.focal ?? position }} />}
    </div>
  );
}

/** Tarjeta translúcida que se monta sobre la foto de cabecera. */
export function HeroCard({ children }: { children: ReactNode }) {
  return <div className="relative mx-3 -mt-15 rounded-3xl bg-white/95 px-4.5 py-4 shadow-hero backdrop-blur-lg lg:mx-5">{children}</div>;
}
