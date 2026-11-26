import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

// La mayoría de los íconos vienen de lucide-react (librería de íconos de shadcn/ui).
// Aquí solo quedan los que lucide no tiene.

/** Logo de WhatsApp en trazo, mismo estilo que los íconos de lucide. */
export function WhatsAppIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("size-5.5", className)}
      {...props}
    >
      <path d="M3.5 20.5l1.3-4A8.5 8.5 0 1 1 8 19.6z" />
      <path d="M9 8.5c.2 2.6 2.4 5.3 5.5 6l1.2-1.4-2-1-1 .8c-1-.5-1.9-1.4-2.4-2.4l.8-1-1-2z" />
    </svg>
  );
}

/** Palabra "Google" con sus colores. */
export function GoogleWord() {
  return (
    <span className="font-extrabold">
      <span className="text-[#4285F4]">G</span>
      <span className="text-[#EA4335]">o</span>
      <span className="text-[#FBBC05]">o</span>
      <span className="text-[#4285F4]">g</span>
      <span className="text-[#34A853]">l</span>
      <span className="text-[#EA4335]">e</span>
    </span>
  );
}

export function Stars({ className }: { className?: string }) {
  return <span className={cn("tracking-[1px] text-star", className)}>★★★★★</span>;
}
