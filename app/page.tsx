import type { Metadata } from "next";
import Inicio from "@/components/views/Inicio";
import { getDoctor, type Doctor } from "@/lib/doctor";
import { CONSULTORIO, SITE_URL, sinRastreo } from "@/lib/sitio";

// Título, descripción y vista previa en redes vienen del layout; aquí solo el enlace canónico.
export const metadata: Metadata = { alternates: { canonical: "/" } };

/**
 * Datos estructurados de médico (schema.org Physician) para buscadores.
 * Solo datos confirmados: el horario y la calificación de Google se agregarán cuando
 * estén resueltos en PENDIENTES (sección 2).
 */
function datosMedico(d: Doctor) {
  const sameAs = [d.perfilLymbika, d.instagram, d.facebook].filter((u): u is string => !!u).map(sinRastreo);
  return {
    "@context": "https://schema.org",
    "@type": "Physician",
    "@id": `${SITE_URL}/#medico`,
    name: d.nombre,
    description: d.bio,
    url: SITE_URL,
    image: d.fotos.portada?.url ?? d.avatar ?? undefined,
    telephone: d.tel.replace(/^tel:/, ""),
    medicalSpecialty: "https://schema.org/Renal",
    priceRange: d.precioTxt,
    address: {
      "@type": "PostalAddress",
      streetAddress: `${d.landing.hospital}, ${d.landing.consultorio}`,
      addressLocality: CONSULTORIO.ciudad,
      addressRegion: CONSULTORIO.estado,
      addressCountry: CONSULTORIO.pais,
    },
    ...(d.cedulaEsp && {
      identifier: { "@type": "PropertyValue", propertyID: "Cédula de especialidad", value: d.cedulaEsp },
    }),
    ...(sameAs.length && { sameAs }),
  };
}

export default async function Page() {
  const doctor = await getDoctor(); // misma petición que el layout (Next.js la deduplica)
  return (
    <>
      <script
        type="application/ld+json"
        // "<" escapado para que un texto del CMS no pueda cerrar la etiqueta <script>
        dangerouslySetInnerHTML={{ __html: JSON.stringify(datosMedico(doctor)).replace(/</g, "\\u003c") }}
      />
      <Inicio />
    </>
  );
}
