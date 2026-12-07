import type { Metadata } from "next";
import MiControl from "@/components/views/MiControl";
import { NO_INDEXAR } from "@/lib/sitio";

// Muestra datos de ejemplo o de un paciente: no debe salir en buscadores.
export const metadata: Metadata = { title: "Mi control", robots: NO_INDEXAR };

export default function Page() {
  return <MiControl />;
}
