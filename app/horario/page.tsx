import Horario from "@/components/views/Horario";
import { metadataPagina } from "@/lib/sitio";

export const metadata = metadataPagina({
  titulo: "Agenda tu cita",
  descripcion: "Elige día y hora para tu consulta con la nefróloga en el Consultorio 631 del Hospital Star Médica, Ciudad Juárez.",
  ruta: "/horario",
});

export default function Page() {
  return <Horario />;
}
