// Actualiza la landing en cuanto se guarda algo en el CMS (webhook de Strapi).
//
// Configuración en Strapi → Settings → Webhooks → "Create new webhook":
//   URL:     https://<dominio-de-la-landing>/api/revalidate
//   Headers: Authorization = Bearer <REVALIDATE_SECRET>
//   Events:  Entry (create, update, delete, publish, unpublish) y Media (create, update, delete)
//
// Prueba manual:
//   curl -X POST https://<dominio>/api/revalidate -H "Authorization: Bearer <REVALIDATE_SECRET>"

import { revalidateTag } from "next/cache";
import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { DOCTOR_CACHE_TAG, DOCTOR_SLUG } from "@/lib/doctor";

/** Compara el secreto sin filtrar información por el tiempo de respuesta. */
function secretOk(received: string | null, expected: string) {
  if (!received) return false;
  const a = Buffer.from(received);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(req: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) {
    return NextResponse.json({ ok: false, error: "REVALIDATE_SECRET no está configurado en el servidor" }, { status: 500 });
  }

  const auth = req.headers.get("authorization");
  const token = auth?.startsWith("Bearer ") ? auth.slice(7).trim() : req.headers.get("x-revalidate-secret");
  if (!secretOk(token, secret)) {
    return NextResponse.json({ ok: false, error: "No autorizado" }, { status: 401 });
  }

  // Cuerpo del webhook de Strapi: { event, model, entry, ... }. Puede venir vacío en pruebas manuales.
  let body: { event?: string; model?: string; entry?: { slug?: string } } = {};
  try {
    body = await req.json();
  } catch {}

  // Si el cambio es de otro doctor, no hace falta actualizar esta landing.
  const slug = body.entry?.slug;
  if (body.model === "doctor" && slug && slug !== DOCTOR_SLUG) {
    return NextResponse.json({ ok: true, revalidated: false, reason: `cambio de otro doctor (${slug})` });
  }

  // Marca como viejos los datos de la API y las páginas que los usan (todas: el layout consulta la API).
  // Con "max", la siguiente visita recibe todavía la versión guardada y la nueva se genera por detrás;
  // si la API no responde, se conserva la versión anterior en lugar de mostrar un error.
  // No usar { expire: 0 } ni revalidatePath: borran la versión guardada y, con la API caída, la página da error 500.
  revalidateTag(DOCTOR_CACHE_TAG, "max");

  return NextResponse.json({ ok: true, revalidated: true, event: body.event ?? "manual", model: body.model ?? null, at: new Date().toISOString() });
}
