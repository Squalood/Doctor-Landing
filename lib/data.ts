// Contenido y datos de la landing (extraídos del prototipo HTML).
// Lo que viene de la API de Lymbika vive en ./doctor.ts.

import type { Caso, Story, StoryFrame } from "./contenido";
import type { Doctor } from "./doctor";

// Los tipos del contenido editable viven en ./contenido.ts; se reexportan para no cambiar los imports.
export type { Caso, Destino, Pregunta, Servicio, Story, StoryFrame } from "./contenido";

/**
 * Archivos locales que no vienen de la API: el logo de Lymbika, igual para todos los doctores.
 * Las fotos y el video de las historias se toman del CMS: ver `doctor.fotos` y GALERIA en ./doctor.ts.
 */
export const IMG = {
  iso: "/img/lymbika-iso.png", // logo Lymbika
  isoBlanco: "/img/lymbika-iso-blanco.png", // logo Lymbika (modo oscuro)
} as const;

/** Vistas de la app. "inicio" vive en "/" y el resto en "/<vista>". */
export type View =
  | "inicio"
  | "creatinina"
  | "cateter"
  | "horario"
  | "cita"
  | "mensajes"
  | "mi-atencion"
  | "mi-control";

export const VIEWS: View[] = ["inicio", "creatinina", "cateter", "horario", "cita", "mensajes", "mi-atencion", "mi-control"];

export function pathFor(v: View) {
  return v === "inicio" ? "/" : `/${v}`;
}

/** Cuadro con foto del CMS; si la foto no está disponible, se muestra solo el texto. */
function fotoFrame(url: string | undefined, cap: string): StoryFrame {
  return url ? { img: url, cap } : { text: cap };
}

/**
 * Historias de la portada. Si el CMS tiene historias (`landingHistorias`), se usan esas.
 * Si no, se arman aquí con las fotos de la galería y las reseñas de pacientes en "Opiniones".
 */
export function buildStories(d: Doctor): Story[] {
  if (d.historias) return d.historias;
  const doctora = d.fotos.doctora?.url;
  const proc = d.fotos.procedimiento?.url;
  const portada = d.fotos.portada?.url;
  const { storyConocela, storyConsulta, doctoraMini, videoPoster, video } = d.fotos;
  return [
    {
      t: "Conócela",
      img: storyConocela?.url ?? doctora ?? null,
      frames: [
        fotoFrame(doctora, "Soy la Dra. Ana Karen, nefróloga."),
        { text: "Me formé en el CMN del Noroeste: primer lugar de mi generación." },
        fotoFrame(proc, "Yo misma coloco catéteres y hago biopsias renales."),
      ],
      cta: "Agendar valoración",
      caso: 0,
    },
    {
      t: "¿Diabetes?",
      img: videoPoster?.url ?? null,
      // sin video, la historia muestra su mensaje en texto
      frames: [video ? { video: video.url, poster: videoPoster?.url } : { text: d.casos[1]?.ella ?? "" }],
      cta: "Agendar revisión",
      caso: 1,
    },
    {
      t: "Diálisis",
      img: proc ?? null,
      frames: [
        { text: "Hay dos tipos: hemodiálisis y diálisis peritoneal." },
        { text: "La diálisis peritoneal se puede hacer en casa." },
        fotoFrame(proc, "Ella coloca el catéter para hemodiálisis."),
      ],
      cta: "Pedir segunda opinión",
      caso: 2,
    },
    {
      t: "1.ª consulta",
      img: storyConsulta?.url ?? portada ?? null,
      frames: [
        fotoFrame(portada, "30 minutos, sin prisa."),
        { text: "Te explica en qué etapa están tus riñones." },
        { text: "Revisa tus medicamentos y te entrega tu plan por escrito." },
      ],
      cta: "Agendar valoración",
      caso: 0,
    },
    {
      t: "Opiniones",
      img: doctoraMini?.url ?? d.avatar,
      frames: [
        { text: `${d.landing.google.calificacion} en Google · ${d.landing.google.opiniones} opiniones.` },
        { text: "“Excelente nefróloga. Muy profesional, dedicada y con un trato humano excepcional.”" },
        ...d.resenas.slice(0, 3).map((r) => ({ text: `“${r}”` })),
      ],
      cta: "Agendar valoración",
      caso: 0,
    },
  ];
}

/* ---------- WhatsApp ---------- */
export function wa(d: Doctor, txt: string) {
  return `https://wa.me/${d.waNum}?text=${encodeURIComponent(txt)}`;
}
export function waCaso(d: Doctor, c: Caso) {
  return wa(d, `Hola, quiero informes con la ${d.nombre} (nefróloga). Mi caso: ${c.chip}.`);
}
export function waServicio(d: Doctor, svc: string) {
  return wa(d, `Hola, me interesa: ${svc} con la ${d.nombre}.`);
}
export function waEnglish(d: Doctor) {
  return wa(d, `Hi! I'd like an appointment with ${d.nombre.replace(/^Dra\.?\s*/, "Dr. ")} (nephrologist). I prefer English.`);
}

/** Precio del caso: si no tiene uno propio, usa el precio de consulta de la API. */
export function precioCaso(c: Caso, d: Doctor) {
  return c.precio ?? d.precioTxt;
}


/* ---------- Mi control ---------- */
export type MetricKey = "pre" | "peso" | "glu";
export const METRIC_INFO: Record<MetricKey, { t: string; u: string; meta: [number, number]; metaTxt: string }> = {
  pre: { t: "Presión", u: "mmHg", meta: [0, 130], metaTxt: "meta: menos de 130" },
  peso: { t: "Peso", u: "kg", meta: [69, 72], metaTxt: "meta: 69 a 72 kg" },
  glu: { t: "Azúcar", u: "mg/dL", meta: [70, 140], metaTxt: "meta: 70 a 140" },
};
export const CONTROL_INICIAL = {
  sel: "pre" as MetricKey,
  streak: 12,
  v: {
    pre: [124, 128, 131, 126, 129, 133, 127, 125, 130, 128, 126, 132, 129, 127],
    peso: [71.2, 71.0, 71.4, 71.1, 70.8, 71.3, 71.6, 71.2, 71.0, 70.9, 71.1, 71.4, 71.2, 71.0],
    glu: [118, 126, 131, 122, 119, 128, 135, 121, 117, 124, 129, 133, 120, 118],
  } as Record<MetricKey, number[]>,
  dia: [80, 82, 84, 81, 80, 85, 82, 80, 83, 82, 81, 84, 82, 80],
};

export function inMeta(k: MetricKey, x: number) {
  const m = METRIC_INFO[k].meta;
  return x >= m[0] && x <= m[1];
}

/* ---------- utilidades ---------- */
export function hhmm(addMin = 0) {
  const d = new Date(Date.now() + addMin * 60000);
  let h = d.getHours();
  const m = d.getMinutes();
  const ap = h >= 12 ? "pm" : "am";
  h = h % 12 || 12;
  return `${h}:${m < 10 ? "0" : ""}${m} ${ap}`;
}

export function secs(s: number) {
  return `0:${s < 10 ? "0" : ""}${s}`;
}
