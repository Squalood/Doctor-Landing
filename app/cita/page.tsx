import type { Metadata } from "next";
import Cita from "@/components/views/Cita";
import { NO_INDEXAR } from "@/lib/sitio";

// Muestra datos de ejemplo o de un paciente: no debe salir en buscadores.
export const metadata: Metadata = { title: "Tu cita", robots: NO_INDEXAR };

export default function Page() {
  return <Cita />;
}
