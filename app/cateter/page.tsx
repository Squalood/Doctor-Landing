import Cateter from "@/components/views/Cateter";
import { metadataPagina } from "@/lib/sitio";

export const metadata = metadataPagina({
  titulo: "Catéter para hemodiálisis en Ciudad Juárez",
  descripcion:
    "Colocación de catéter para hemodiálisis por tu nefróloga, con seguimiento después. Precio total con hospital incluido antes de decidir. Consultorio 631, Hospital Star Médica.",
  ruta: "/cateter",
});

export default function Page() {
  return <Cateter />;
}
