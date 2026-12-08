// Datos dinámicos de la doctora desde la API de Lymbika (Strapi).
// Se consultan en el servidor y se cachean 1 hora (ISR). Si la API falla o tarda:
// - en el sitio publicado se conserva la última versión buena (ver getDoctor);
// - al compilar o en local se usan los valores de respaldo (DEFAULTS) para que la página nunca se rompa.

import { CONTENIDO_RESPALDO, POPULATE_DOCTOR, contenidoDesdeCms, type Contenido } from "./contenido";

export const DOCTOR_SLUG = "dra-ana-karen-ramirez-iracheta";
/**
 * Backend de Lymbika. Para probar contra el Strapi local: LYMBIKA_API_URL=http://localhost:1337
 * (en .env.local). Sin la variable se usa producción.
 */
const API_BASE = (process.env.LYMBIKA_API_URL ?? "https://lymbika-backend.onrender.com").replace(/\/$/, "");
const API_URL = `${API_BASE}/api/doctors?filters[slug][$eq]=${DOCTOR_SLUG}&${POPULATE_DOCTOR}`;
/** Avisos legales generales de Lymbika (COFEPRIS, aviso de privacidad). */
const SITE_CONFIG_URL = `${API_BASE}/api/site-config`;
export const REVALIDATE_SECONDS = 3600;
/** Etiqueta de caché de los datos del doctor (la usa /api/revalidate para refrescar al guardar en el CMS). */
export const DOCTOR_CACHE_TAG = "doctor";
const TIMEZONE = "America/Ciudad_Juarez";

export type AgendaDia = { abbr: string; num: string; largo: string; pase: string };
export type Agenda = { dias: AgendaDia[]; horas: string[]; busy: number[][] };

/** Imagen del CMS. `focal` es el encuadre (object-position) si el CMS define un punto focal. */
export type Foto = { url: string; alt: string | null; focal: string | null };

/**
 * Archivos que la landing busca por nombre en la galería del CMS (sin extensión ni mayúsculas).
 * Si cambian un nombre en el CMS, actualizarlo aquí. Si hay dos con el mismo nombre, se usa el primero.
 */
const GALERIA = {
  doctora: "doctora", // historia "Conócela" y foto de la doctora
  procedimiento: "procedimiento", // historias "Conócela" y "Diálisis"
  storyConocela: "story-conocela", // miniatura de "Conócela" (200×200)
  storyConsulta: "story-consulta", // miniatura de "1.ª consulta" (200×200)
  doctoraMini: "doctora-mini", // miniatura de "Opiniones" (200×200)
  videoPoster: "video-poster", // miniatura de "¿Diabetes?" e imagen de espera del video (540×960)
  video: "video-diabetes", // video de la historia "¿Diabetes?"
} as const;
type ArchivoGaleria = keyof typeof GALERIA;

/** Datos de la doctora + contenido editable de la landing (casos, historias, consultorio, avisos: ver ./contenido.ts). */
export type Doctor = Contenido & {
  nombre: string;
  ubicacion: string;
  bio: string;
  precio: number;
  precioTxt: string; // "$1,200"
  cedulaEsp: string | null;
  avatar: string | null; // foto de perfil (miniatura); sin foto se muestran las iniciales
  /** portada = mainImage; el resto, de la galería (ver GALERIA). `video` es el .mp4 de "¿Diabetes?". */
  fotos: Record<"portada" | ArchivoGaleria, Foto | null>;
  waNum: string; // solo dígitos, p. ej. 526561100446
  tel: string; // href "tel:+52..."
  web: string | null;
  webHost: string | null; // "drakareniracheta.com"
  perfilLymbika: string; // perfil público en lymbika.com
  instagram: string | null;
  facebook: string | null;
  resenas: string[]; // comentarios de pacientes en Lymbika
  agenda: Agenda;
  fuente: "api" | "respaldo";
};

/* ---------- nombres de días y meses ---------- */
const NOMBRES_DIA = ["domingo", "lunes", "martes", "miercoles", "jueves", "viernes", "sabado"];
const ABBR = ["DOM", "LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB"];
const LARGO = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

/* ---------- respaldo (valores del prototipo) ---------- */
const DEFAULT_DIAS_SEMANA = [2, 3, 4, 5]; // martes a viernes
const DEFAULT_INICIO = 15 * 60;
const DEFAULT_FIN = 20 * 60;

/**
 * Fotos locales de respaldo (public/img) para cuando la API no responde al compilar o no trae alguna.
 * Poner en `false` solo para comprobar que las fotos llegan de la API.
 */
const USAR_RESPALDO_LOCAL = true;
const local = (url: string): Foto | null => (USAR_RESPALDO_LOCAL ? { url, alt: null, focal: null } : null);

export const DEFAULTS: Doctor = {
  nombre: "Dra. Ana Karen Ramírez Iracheta",
  ubicacion: "Ciudad Juárez",
  bio: "Nefróloga certificada en Ciudad Juárez. Primera consulta con plan por escrito en 30 minutos.",
  precio: 1200,
  precioTxt: "$1,200",
  cedulaEsp: "15013903",
  avatar: USAR_RESPALDO_LOCAL ? "/img/avatar.jpg" : null,
  fotos: {
    portada: local("/img/portada.jpg"),
    doctora: local("/img/doctora.jpg"),
    procedimiento: local("/img/procedimiento.jpg"),
    storyConocela: local("/img/story-conocela.jpg"),
    storyConsulta: local("/img/story-consulta.jpg"),
    doctoraMini: local("/img/doctora-mini.jpg"),
    videoPoster: local("/img/video-poster.jpg"),
    video: local("/img/video-diabetes.mp4"),
  },
  waNum: "526561100446",
  tel: "tel:+526561100446",
  web: "https://www.drakareniracheta.com",
  webHost: "drakareniracheta.com",
  perfilLymbika: `https://lymbika.com/doctor/${DOCTOR_SLUG}`,
  instagram: null,
  facebook: null,
  resenas: [],
  agenda: buildAgenda(DEFAULT_DIAS_SEMANA, DEFAULT_INICIO, DEFAULT_FIN),
  fuente: "respaldo",
  ...CONTENIDO_RESPALDO,
};

/* ---------- consulta a la API ---------- */
/**
 * Espera máxima a la API. Render apaga el servidor cuando nadie lo usa y al despertar tarda
 * de 30 a 60 segundos. En el sitio publicado no hace esperar a nadie: los visitantes ven la versión
 * guardada mientras la nueva se genera por detrás.
 */
const API_TIMEOUT_MS = 60_000;

/**
 * Si la API falla en el sitio publicado, conviene lanzar el error: Next.js sigue mostrando la última
 * versión buena y reintenta en la siguiente visita. Al compilar (y en local) no hay versión anterior,
 * así que ahí se usa el respaldo para que la publicación no falle.
 */
const CONSERVAR_VERSION_ANTERIOR =
  process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build";

const pedir = (url: string) =>
  fetch(url, {
    next: { revalidate: REVALIDATE_SECONDS, tags: [DOCTOR_CACHE_TAG] },
    signal: AbortSignal.timeout(API_TIMEOUT_MS),
  });

/** site-config es opcional: si falla, se usan los avisos de respaldo y la página sigue. */
async function getSiteConfig(): Promise<unknown> {
  try {
    const res = await pedir(SITE_CONFIG_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json())?.data ?? null;
  } catch (err) {
    console.warn("[doctor] site-config no respondió; avisos legales de respaldo:", (err as Error).message);
    return null;
  }
}

export async function getDoctor(): Promise<Doctor> {
  try {
    const [res, sitio] = await Promise.all([pedir(API_URL), getSiteConfig()]);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const d = json?.data?.[0];
    if (!d) throw new Error("Doctor no encontrado");
    return normalize(d, sitio);
  } catch (err) {
    const motivo = (err as Error).message;
    if (CONSERVAR_VERSION_ANTERIOR) {
      console.warn("[doctor] la API no respondió; se conserva la versión anterior:", motivo);
      throw err;
    }
    console.warn("[doctor] usando datos de respaldo:", motivo);
    return { ...DEFAULTS, agenda: buildAgenda(DEFAULT_DIAS_SEMANA, DEFAULT_INICIO, DEFAULT_FIN) };
  }
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function normalize(d: any, sitio: any): Doctor {
  const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);

  const precio = typeof d.priceCon === "number" && d.priceCon > 0 ? d.priceCon : DEFAULTS.precio;

  const waDigits = digits(d.clinic?.contactWhatsappLink);
  const telDigits = digits(d.clinic?.contactPhone);
  const telFull = telDigits ? (telDigits.length === 10 ? `52${telDigits}` : telDigits) : null;

  const web = str(d.web);
  let webHost: string | null = null;
  try {
    if (web) webHost = new URL(web).hostname.replace(/^www\./, "");
  } catch {}

  const img = Array.isArray(d.image) ? d.image[0] : d.image;
  const avatar = img?.formats?.thumbnail?.url ?? img?.url ?? DEFAULTS.avatar;

  const galeria: any[] = Array.isArray(d.gallery) ? d.gallery : [];
  const deGaleria = (nombre: string) => foto(galeria.find((g) => baseName(g?.name) === nombre));
  const fotos = { portada: foto(d.mainImage) ?? DEFAULTS.fotos.portada } as Doctor["fotos"];
  for (const clave of Object.keys(GALERIA) as ArchivoGaleria[]) {
    fotos[clave] = deGaleria(GALERIA[clave]) ?? DEFAULTS.fotos[clave];
  }

  const cedula = str(d.credentials)?.match(/\d{6,}/)?.[0] ?? DEFAULTS.cedulaEsp;

  const resenas: string[] = (Array.isArray(d.reviews) ? d.reviews : [])
    .map((r: any) => str(r?.comment))
    .filter(Boolean) as string[];

  const diasSemana = parseDias(str(d.dayAvailable)) ?? DEFAULT_DIAS_SEMANA;
  const inicio = parseHora(str(d.startAvailability)) ?? DEFAULT_INICIO;
  const fin = parseHora(str(d.closedAvailability)) ?? DEFAULT_FIN;

  return {
    nombre: corregirOrtografia(str(d.doctorName) ?? DEFAULTS.nombre),
    ubicacion: corregirOrtografia(str(d.location) ?? DEFAULTS.ubicacion),
    bio: str(d.about) ?? DEFAULTS.bio,
    precio,
    precioTxt: formatPrecio(precio),
    cedulaEsp: cedula,
    avatar,
    fotos,
    waNum: waDigits ?? telFull ?? DEFAULTS.waNum,
    tel: telFull ? `tel:+${telFull}` : DEFAULTS.tel,
    web,
    webHost,
    perfilLymbika: `https://lymbika.com/doctor/${str(d.slug) ?? DOCTOR_SLUG}`,
    instagram: str(d.instagram),
    facebook: str(d.facebook),
    resenas,
    agenda: buildAgenda(diasSemana, inicio, fin),
    fuente: "api",
    ...contenidoDesdeCms(d, sitio, resenas),
  };
}

/* ---------- utilidades ---------- */
/**
 * Corrige la ortografía de textos del CMS que llegan sin acentos ("Ramirez", "Juarez")
 * o sin punto en el título ("Dra Ana"). Solo cambia estas palabras completas, así que
 * no hace nada si el CMS ya trae el texto correcto. Lo ideal es corregirlo en el CMS.
 */
const ORTOGRAFIA: [RegExp, string][] = [
  [/\b(Dra|Dr)(?=\s)/g, "$1."],
  [/\bRamirez\b/g, "Ramírez"],
  [/\bJuarez\b/g, "Juárez"],
];

function corregirOrtografia(texto: string) {
  return ORTOGRAFIA.reduce((t, [patron, reemplazo]) => t.replace(patron, reemplazo), texto);
}

/** Convierte un archivo de Strapi en Foto (o null si no hay). */
function foto(m: any): Foto | null {
  if (!m || typeof m.url !== "string") return null;
  const fp = m.focalPoint;
  let focal: string | null = null;
  if (fp && typeof fp.x === "number" && typeof fp.y === "number") {
    const pct = (v: number) => `${Math.round(v <= 1 ? v * 100 : v)}%`;
    focal = `${pct(fp.x)} ${pct(fp.y)}`;
  }
  const alt = typeof m.alternativeText === "string" && m.alternativeText.trim() ? m.alternativeText.trim() : null;
  return { url: m.url, alt, focal };
}

/** "Procedimiento.JPG" → "procedimiento" */
function baseName(name: unknown) {
  return typeof name === "string" ? name.trim().toLowerCase().replace(/.[a-z0-9]+$/, "") : "";
}

function digits(v: unknown) {
  if (typeof v !== "string") return null;
  const m = v.replace(/\D/g, "");
  return m.length >= 10 ? m : null;
}

export function formatPrecio(n: number) {
  return "$" + new Intl.NumberFormat("es-MX", { maximumFractionDigits: 0 }).format(n);
}

/** "15:00:00" → 900 (minutos desde medianoche) */
function parseHora(v: string | null) {
  const m = v?.match(/^(\d{1,2}):(\d{2})/);
  return m ? +m[1] * 60 + +m[2] : null;
}

/** "Martes a Viernes" → [2,3,4,5] · "Lunes, Miércoles y Viernes" → [1,3,5] */
function parseDias(v: string | null) {
  if (!v) return null;
  const t = v.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const found = [...t.matchAll(/domingo|lunes|martes|miercoles|jueves|viernes|sabado/g)].map((m) => NOMBRES_DIA.indexOf(m[0]));
  if (!found.length) return null;
  if (found.length === 2 && /\s+a\s+/.test(t)) {
    const out: number[] = [];
    for (let d = found[0]; ; d = (d + 1) % 7) {
      out.push(d);
      if (d === found[1] || out.length > 7) break;
    }
    return out;
  }
  return [...new Set(found)];
}

function labelHora(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${h % 12 || 12}:${m < 10 ? "0" : ""}${m} ${h >= 12 ? "pm" : "am"}`;
}

/**
 * Próximos 5 días de consulta (desde mañana, hora de Cd. Juárez) y horarios cada 30 min.
 * La API no expone citas ocupadas, así que la ocupación sigue siendo simulada.
 */
export function buildAgenda(diasSemana: number[], inicio: number, fin: number, cuantos = 5): Agenda {
  const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const [y, mo, da] = hoy.split("-").map(Number);
  const dias: AgendaDia[] = [];
  for (let k = 1; dias.length < cuantos && k <= 60; k++) {
    const f = new Date(Date.UTC(y, mo - 1, da + k));
    const dow = f.getUTCDay();
    if (!diasSemana.includes(dow)) continue;
    const num = String(f.getUTCDate());
    const mes = MES[f.getUTCMonth()];
    dias.push({ abbr: ABBR[dow], num, largo: `${LARGO[dow]} ${num} ${mes}`, pase: `${ABBR[dow]} ${num} ${mes.toUpperCase()}` });
  }

  const horas: string[] = [];
  for (let t = inicio; t + 30 <= fin; t += 30) horas.push(labelHora(t));
  if (!horas.length) horas.push(labelHora(inicio));

  // ocupación simulada y determinista (el último día queda libre)
  const n = horas.length;
  const busy = dias.map((_, i) => (i === dias.length - 1 ? [] : [...new Set([(i * 2 + 1) % n, (i * 3 + 5) % n, ...(i % 2 ? [(i * 4 + 2) % n] : [])])]));

  return { dias, horas, busy };
}
