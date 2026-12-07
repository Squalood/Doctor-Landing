import type { Metadata } from "next";
import MiAtencion from "@/components/views/MiAtencion";
import { NO_INDEXAR } from "@/lib/sitio";

// Muestra datos de ejemplo o de un paciente: no debe salir en buscadores.
export const metadata: Metadata = { title: "Mi atención", robots: NO_INDEXAR };

export default function Page() {
  return <MiAtencion />;
}
