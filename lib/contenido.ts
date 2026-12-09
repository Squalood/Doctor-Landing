// Contenido editable de la landing: viene del CMS (campos `landing*` del doctor, sus tarifas,
// el grupo de preguntas `landingFaq` y `site-config`).
// Cada parte tiene un respaldo con el texto original de la landing, que se usa mientras el CMS
// esté vacío o si no trae esa parte. Así el contenido se puede capturar poco a poco.

import type { View } from "./data";
import { CONSULTORIO } from "./sitio";

/* ---------- tipos ---------- */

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
  /** Botón secundario; sin texto no se muestra. */
  cta2: string | null;
  go2: Destino | null;
  motivo: string;
};

export type StoryFrame = { img?: string; cap?: string; text?: string; video?: string; poster?: string };
export type Story = { t: string; img: string | null; frames: StoryFrame[]; cta: string; caso: number };

export type Servicio = { svc: string; desc: string };
export type Pregunta = [pregunta: string, respuesta: string];

export type Landing = {
  etiqueta: string; // "Nefróloga certificada"
  consultorio: string; // "Consultorio 631"
  hospital: string; // "Hospital Star Médica"
  mapas: { maps: string; waze: string; uber: string };
  google: { calificacion: string; opiniones: number; url: string }; // calificacion "5.0"
  urgencias: string;
};

/** Avisos legales generales de Lymbika (site-config), no de un doctor. */
export type Legal = { cofepris: string | null; privacidadUrl: string };

export type Contenido = {
  landing: Landing;
  casos: Caso[];
  /** null = historias armadas en el código con las fotos de la galería (ver buildStories). */
  historias: Story[] | null;
  servicios: Servicio[];
  preguntas: Pregunta[];
  legal: Legal;
};

/* ---------- consulta ---------- */

/**
 * Qué pedirle a Strapi del doctor. `populate=*` no alcanza: solo llena el primer nivel y los
 * campos de la landing tienen componentes dentro de componentes (casos → incluye, historias → cuadros).
 */
export const POPULATE_DOCTOR = [
  "populate[image]=true",
  "populate[mainImage]=true",
  "populate[gallery]=true",
  "populate[clinic]=true",
  "populate[reviews]=true",
  "populate[landing][populate][hospital]=true",
  "populate[landingCasos][populate][incluye]=true",
  "populate[landingHistorias][populate][miniatura]=true",
  "populate[landingHistorias][populate][cuadros][populate][archivo]=true",
  // "También atiende": servicios médicos de las tarifas del doctor
  "populate[service_rates][populate][medical_service][fields][0]=name",
  "populate[service_rates][populate][medical_service][fields][1]=description",
  // preguntas frecuentes: grupo de faq-group ligado al doctor
  "populate[landingFaq][populate][faq]=true",
].join("&");

/* ---------- respaldo (texto original de la landing) ---------- */

const hospitalRespaldo = "Hospital Star Médica";

export const LANDING_RESPALDO: Landing = {
  etiqueta: "Nefróloga certificada",
  consultorio: "Consultorio 631",
  hospital: hospitalRespaldo,
  mapas: enlacesMapa(hospitalRespaldo),
  google: { calificacion: "5.0", opiniones: 10, url: "https://maps.app.goo.gl/Yvm2DaDYzaKuccgw5" },
  urgencias:
    "Si hay falta de aire, no orina en 24 horas, confusión o dolor de pecho, no esperes: llama al 911 o acude a urgencias.",
};

export const LEGAL_RESPALDO: Legal = { cofepris: null, privacidadUrl: "https://lymbika.com/privacidad" };

export const CASOS_RESPALDO: Caso[] = [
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

export const SERVICIOS_RESPALDO: Servicio[] = [
  { svc: "Hemodiálisis", desc: "Indicación, inicio y seguimiento" },
  { svc: "Diálisis peritoneal", desc: "Tratamiento que se hace en casa" },
  { svc: "Trasplante renal", desc: "Evaluación antes y seguimiento después" },
  { svc: "Biopsia renal", desc: "Para conocer la causa del daño" },
  { svc: "Atención en hospitalización", desc: "Si estás internado y necesitas nefrología" },
];

export const PREGUNTAS_RESPALDO: Pregunta[] = [
  ["¿Necesito que otro médico me envíe?", "No. Puedes agendar directo. Si tienes referencia, tráela."],
  ["¿Cuánto dura la consulta?", "Media hora, sin prisas."],
  ["¿Atiende en inglés?", "Sí, la consulta y las dudas por WhatsApp."],
];

export const CONTENIDO_RESPALDO: Contenido = {
  landing: LANDING_RESPALDO,
  casos: CASOS_RESPALDO,
  historias: null,
  servicios: SERVICIOS_RESPALDO,
  preguntas: PREGUNTAS_RESPALDO,
  legal: LEGAL_RESPALDO,
};

/* ---------- del CMS al formato de la landing ---------- */
/* eslint-disable @typescript-eslint/no-explicit-any */

const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);

/** Valores de los enum del CMS (doctor.caso-landing) → vistas de la landing. */
const DESTINOS: Record<string, Destino> = {
  agenda: "horario",
  mensajes: "mensajes",
  creatinina: "creatinina",
  cateter: "cateter",
  estudios: "scan",
};

/** "Star Médica" → "Hospital Star Médica"; un nombre que ya empieza con "Hospital" se deja igual. */
function nombreHospital(nombre: string) {
  return /^hospital\b/i.test(nombre) ? nombre : `Hospital ${nombre}`;
}

/** Enlaces para llegar al hospital, buscándolo por nombre y ciudad. */
function enlacesMapa(hospital: string, mapsUrl?: string | null) {
  const lugar = encodeURIComponent(`${hospital} ${CONSULTORIO.ciudad}`);
  return {
    maps: mapsUrl || `https://www.google.com/maps/search/?api=1&query=${lugar}`,
    waze: `https://waze.com/ul?q=${lugar}&navigate=yes`,
    uber: `https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff%5Bformatted_address%5D=${lugar}`,
  };
}

function landingDesdeCms(l: any): Landing {
  const r = LANDING_RESPALDO;
  if (!l) return r;
  const hospitalCms = str(l.hospital?.hospitalName);
  const hospital = hospitalCms ? nombreHospital(hospitalCms) : r.hospital;
  const calificacion = Number(l.googleCalificacion);
  return {
    etiqueta: str(l.etiqueta) ?? r.etiqueta,
    consultorio: str(l.consultorio) ?? r.consultorio,
    hospital,
    mapas: hospitalCms || str(l.mapsUrl) ? enlacesMapa(hospital, str(l.mapsUrl)) : r.mapas,
    google: {
      calificacion: l.googleCalificacion != null && Number.isFinite(calificacion) ? calificacion.toFixed(1) : r.google.calificacion,
      opiniones: Number.isInteger(l.googleOpiniones) ? l.googleOpiniones : r.google.opiniones,
      url: str(l.googleResenasUrl) ?? r.google.url,
    },
    urgencias: str(l.textoUrgencias) ?? r.urgencias,
  };
}

function casoDesdeCms(c: any): Caso | null {
  const chip = str(c?.chip);
  if (!chip) return null;
  const go = DESTINOS[c.destino] ?? "horario";
  const cta2 = str(c.botonSecundario);
  return {
    chip,
    titulo: str(c.titulo) ?? chip,
    ella: str(c.frase) ?? "",
    oferta: str(c.oferta) ?? chip,
    incluye: (Array.isArray(c.incluye) ? c.incluye : []).map((i: any) => str(i?.text)).filter(Boolean) as string[],
    precio: str(c.precioTexto),
    nota: str(c.nota) ?? "",
    cta: str(c.boton) ?? "Agendar valoración",
    go: go === "scan" ? "horario" : go,
    cta2,
    go2: cta2 ? (DESTINOS[c.destinoSecundario] ?? null) : null,
    motivo: str(c.motivo) ?? `Quiero una cita: ${chip}.`,
  };
}

/** Cuadro de historia: imagen o video con texto encima, o solo texto. */
function cuadroDesdeCms(q: any, poster: string | undefined): StoryFrame | null {
  const url = str(q?.archivo?.url);
  const texto = str(q?.texto) ?? undefined;
  if (url && String(q.archivo.mime ?? "").startsWith("video/")) return { video: url, poster };
  if (url) return { img: url, cap: texto };
  return texto ? { text: texto } : null;
}

function historiaDesdeCms(h: any, totalCasos: number, resenas: string[]): Story | null {
  const t = str(h?.titulo);
  if (!t) return null;
  const miniatura = str(h.miniatura?.url) ?? undefined;
  const frames = (Array.isArray(h.cuadros) ? h.cuadros : [])
    .map((q: any) => cuadroDesdeCms(q, miniatura))
    .filter(Boolean) as StoryFrame[];
  if (h.agregarResenas) frames.push(...resenas.slice(0, 3).map((r) => ({ text: `“${r}”` })));
  if (!frames.length) return null;
  // `caso` en el CMS cuenta desde 1 (el primer caso de la lista); fuera de rango, el primero.
  const caso = Number.isInteger(h.caso) && h.caso >= 1 && h.caso <= totalCasos ? h.caso - 1 : 0;
  return { t, img: miniatura ?? null, frames, cta: str(h.boton) ?? "Agendar valoración", caso };
}

/**
 * "También atiende": cada servicio médico ligado al doctor por sus tarifas, una sola vez y en el
 * orden de las tarifas. Descripción: la de la primera tarifa de ese servicio que tenga una (es más
 * corta y para pacientes); si ninguna, la del servicio médico.
 */
function serviciosDesdeTarifas(tarifas: any[]): Servicio[] {
  const porServicio = new Map<string, Servicio>();
  for (const t of tarifas) {
    const m = t?.medical_service;
    const nombre = str(m?.name);
    if (!nombre) continue;
    const clave = m.documentId ?? nombre;
    const actual = porServicio.get(clave);
    if (!actual) porServicio.set(clave, { svc: nombre, desc: str(t.descripcion) ?? str(m.description) ?? "" });
    else if (str(t.descripcion) && actual.desc === (str(m.description) ?? "")) actual.desc = str(t.descripcion)!;
  }
  return [...porServicio.values()];
}

/** Convierte los campos de la landing del doctor y el site-config al formato de la página. */
export function contenidoDesdeCms(d: any, sitio: any, resenas: string[]): Contenido {
  const lista = (v: unknown): any[] => (Array.isArray(v) ? v : []);

  const casosCms = lista(d.landingCasos).map(casoDesdeCms).filter(Boolean) as Caso[];
  const casos = casosCms.length ? casosCms : CASOS_RESPALDO;

  const historias = lista(d.landingHistorias)
    .map((h) => historiaDesdeCms(h, casos.length, resenas))
    .filter(Boolean) as Story[];

  const servicios = serviciosDesdeTarifas(lista(d.service_rates));

  const preguntas = lista(d.landingFaq?.faq)
    .map((p) => [str(p?.question), str(p?.answer)])
    .filter((p): p is Pregunta => !!p[0] && !!p[1]);

  return {
    landing: landingDesdeCms(d.landing),
    casos,
    historias: historias.length ? historias : null,
    servicios: servicios.length ? servicios : SERVICIOS_RESPALDO,
    preguntas: preguntas.length ? preguntas : PREGUNTAS_RESPALDO,
    legal: {
      cofepris: str(sitio?.avisoCofepris) ?? LEGAL_RESPALDO.cofepris,
      privacidadUrl: str(sitio?.avisoPrivacidadUrl) ?? LEGAL_RESPALDO.privacidadUrl,
    },
  };
}
