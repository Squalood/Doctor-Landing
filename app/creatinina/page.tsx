import Creatinina from "@/components/views/Creatinina";
import { metadataPagina } from "@/lib/sitio";

export const metadata = metadataPagina({
  titulo: "Creatinina alta: qué significa y qué hacer",
  descripcion:
    "¿Te salió la creatinina alta? Detectada a tiempo, en muchos casos se puede frenar el daño al riñón. Consulta con nefróloga en Ciudad Juárez: en qué etapa están tus riñones y plan por escrito.",
  ruta: "/creatinina",
});

export default function Page() {
  return <Creatinina />;
}
