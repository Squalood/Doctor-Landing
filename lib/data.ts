// Contenido y datos de la landing (extraídos del prototipo HTML).
// Lo que viene de la API de Lymbika vive en ./doctor.ts.

import type { Doctor } from "./doctor";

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

/** Destino de un botón: una vista o abrir la cámara para escanear estudios. */
export type Destino = View | "scan";

export type Caso = {
  chip: string;
  titulo: string;
  ella: string;
  oferta: string;
  incluye: string[];
  /** null = precio de consulta de la API */
  precio: string | null;
  nota: string;
  cta: string;
  go: View;
  cta2: string;
  go2: Destino;
  motivo: string;
};

export const CASOS: Caso[] = [
  {
    chip: "Creatinina alta",
    titulo: "Me salió la creatinina alta",
    ella: "“Te explico en qué etapa están tus riñones y sales con tu plan por escrito.”",
    oferta: "Valoración renal",
    incluye: [
      "En qué etapa están tus riñones, en palabras sencillas",
      "Revisión de todos tus medicamentos",
      "Plan por escrito y dudas por WhatsApp la semana siguiente",
      "Medicamentos a precio preferencial con tu receta",
    ],
    precio: null,
    nota: "30 min · primera vez",
    cta: "Agendar valoración",
    go: "horario",
    cta2: "Leer más sobre creatinina alta",
    go2: "creatinina",
    motivo: "Me salió la creatinina alta en mis análisis.",
  },
  {
    chip: "Diabetes o presión",
    titulo: "Tengo diabetes o presión alta",
    ella: "“Reviso tus análisis y tus medicamentos para proteger tus riñones desde hoy.”",
    oferta: "Revisión y plan de control",
    incluye: [
      "Función de tus riñones con tus análisis",
      "Metas de presión, azúcar y creatinina",
      "Guía de alimentación para tu etapa",
      "Medicamentos a precio preferencial con tu receta",
    ],
    precio: null,
    nota: "30 min · primera vez",
    cta: "Agendar revisión",
    go: "horario",
    cta2: "Mandar mis análisis primero",
    go2: "scan",
    motivo: "Tengo diabetes o presión alta y quiero revisar mis riñones.",
  },
  {
    chip: "Me dijeron diálisis",
    titulo: "Me dijeron que necesito diálisis",
    ella: "“Antes de empezar, reviso tu caso desde cero y te doy mi opinión por escrito.”",
    oferta: "Segunda opinión",
    incluye: [
      "Revisión de tus estudios, recetas y resúmenes",
      "Todas las opciones de tratamiento, no solo una",
      "Mi opinión por escrito para decidir con tu familia",
    ],
    precio: "[precio por confirmar]",
    nota: "por escrito",
    cta: "Pedir segunda opinión",
    go: "mensajes",
    cta2: "Mandar mis estudios",
    go2: "scan",
    motivo: "Me dijeron que necesito diálisis y quiero una segunda opinión.",
  },
  {
    chip: "Catéter",
    titulo: "Necesito un catéter para hemodiálisis",
    ella: "“Yo misma lo coloco. Te damos un solo precio total, con hospital incluido.”",
    oferta: "Colocación de catéter",
    incluye: ["Tunelizado o temporal, según tu caso", "Hospital de la red incluido en el precio", "Seguimiento con la doctora"],
    precio: "Precio total",
    nota: "te lo damos en minutos",
    cta: "Cotizar precio total",
    go: "cateter",
    cta2: "Cómo funciona",
    go2: "cateter",
    motivo: "Necesito colocación de catéter para hemodiálisis.",
  },
  {
    chip: "Biopsia o trasplante",
    titulo: "Me hablaron de biopsia o trasplante",
    ella: "“Te explico para qué sirve, cómo se hace y qué sigue.”",
    oferta: "Biopsia renal y protocolo de trasplante",
    incluye: ["Valoración de tu caso", "Qué estudios se necesitan", "Siguientes pasos con fechas"],
    precio: null,
    nota: "valoración primero",
    cta: "Agendar valoración",
    go: "horario",
    cta2: "Preguntar al equipo",
    go2: "mensajes",
    motivo: "Me hablaron de biopsia renal o trasplante.",
  },
];

export type StoryFrame = { img?: string; cap?: string; text?: string; video?: string; poster?: string };
export type Story = { t: string; img: string | null; frames: StoryFrame[]; cta: string; caso: number };

/** Cuadro con foto del CMS; si la foto no está disponible, se muestra solo el texto. */
function fotoFrame(url: string | undefined, cap: string): StoryFrame {
  return url ? { img: url, cap } : { text: cap };
}

/** Historias de la portada. Usa las fotos de la API y agrega las reseñas de pacientes a "Opiniones". */
export function buildStories(d: Doctor): Story[] {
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
      frames: [video ? { video: video.url, poster: videoPoster?.url } : { text: CASOS[1].ella }],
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
        { text: "5.0 en Google · 10 opiniones." },
        { text: "“Excelente nefróloga. Muy profesional, dedicada y con un trato humano excepcional.”" },
        ...d.resenas.slice(0, 3).map((r) => ({ text: `“${r}”` })),
      ],
      cta: "Agendar valoración",
      caso: 0,
    },
  ];
}

export const SERVICIOS = [
  { svc: "Hemodiálisis", desc: "Indicación, inicio y seguimiento" },
  { svc: "Diálisis peritoneal", desc: "Tratamiento que se hace en casa" },
  { svc: "Trasplante renal", desc: "Evaluación antes y seguimiento después" },
  { svc: "Biopsia renal", desc: "Para conocer la causa del daño" },
  { svc: "Atención en hospitalización", desc: "Si estás internado y necesitas nefrología" },
];

/* ---------- WhatsApp y enlaces ---------- */
export const MAPS_URL = "https://www.google.com/maps/search/?api=1&query=Hospital+Star+M%C3%A9dica+Ciudad+Ju%C3%A1rez";
export const WAZE_URL = "https://waze.com/ul?q=Hospital%20Star%20M%C3%A9dica%20Ciudad%20Ju%C3%A1rez&navigate=yes";
export const UBER_URL =
  "https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff%5Bformatted_address%5D=Hospital%20Star%20M%C3%A9dica%20Ciudad%20Ju%C3%A1rez";
export const REVIEWS_URL = "https://maps.app.goo.gl/Yvm2DaDYzaKuccgw5";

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
