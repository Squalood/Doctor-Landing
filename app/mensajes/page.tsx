import type { Metadata } from "next";
import Mensajes from "@/components/views/Mensajes";
import { NO_INDEXAR } from "@/lib/sitio";

// Muestra datos de ejemplo o de un paciente: no debe salir en buscadores.
export const metadata: Metadata = { title: "Mensajes", robots: NO_INDEXAR };

export default function Page() {
  return <Mensajes />;
}
