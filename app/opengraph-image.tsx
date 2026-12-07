// Imagen de 1200×630 que se ve al compartir el sitio en WhatsApp, Facebook, X, etc.
// Se genera con la foto de portada del CMS; si no llega, usa public/img/portada.jpg.
// Las páginas hijas la heredan (Next.js la agrega sola a og:image y twitter:image).
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getDoctor } from "@/lib/doctor";
import { CONSULTORIO, SITE_URL } from "@/lib/sitio";

export const alt = "Dra. Ana Karen Ramírez Iracheta, nefróloga en Ciudad Juárez";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const fuente = (peso: number) => readFile(join(process.cwd(), `assets/fonts/PlusJakartaSans-${peso}.ttf`));
const [semibold, extrabold] = await Promise.all([fuente(600), fuente(800)]);

/** Foto de portada como data URI (la del CMS o, si falla, la copia local). */
async function fotoPortada(url: string | undefined) {
  if (url) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
      if (res.ok) {
        const tipo = res.headers.get("content-type") ?? "image/jpeg";
        return `data:${tipo};base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}`;
      }
    } catch {}
  }
  const local = await readFile(join(process.cwd(), "public/img/portada.jpg"));
  return `data:image/jpeg;base64,${local.toString("base64")}`;
}

export default async function Image() {
  const d = await getDoctor();
  const foto = await fotoPortada(d.fotos.portada?.url);
  const dominio = new URL(SITE_URL).hostname.replace(/^www\./, "");

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#f7f7fc", fontFamily: "Jakarta" }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse solo admite <img> */}
        <img
          src={foto}
          alt=""
          width={520}
          height={630}
          style={{ objectFit: "cover", objectPosition: d.fotos.portada?.focal ?? "50% 30%" }}
        />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 64px" }}>
          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              padding: "10px 22px",
              borderRadius: 999,
              background: "#fdf0f5",
              color: "#c23f76",
              fontSize: 26,
              fontWeight: 800,
            }}
          >
            Nefróloga certificada
          </div>
          <div style={{ marginTop: 28, fontSize: 58, lineHeight: 1.1, fontWeight: 800, color: "#1b1d3a", letterSpacing: -1 }}>
            {d.nombre}
          </div>
          <div style={{ marginTop: 22, fontSize: 30, fontWeight: 600, color: "#5d6079" }}>
            {`${CONSULTORIO.nombre} · ${CONSULTORIO.hospital}`}
          </div>
          <div style={{ fontSize: 30, fontWeight: 600, color: "#5d6079" }}>{d.ubicacion}</div>
          <div style={{ marginTop: 40, fontSize: 28, fontWeight: 800, color: "#6d4fd1" }}>{dominio}</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Jakarta", data: semibold, weight: 600, style: "normal" },
        { name: "Jakarta", data: extrabold, weight: 800, style: "normal" },
      ],
    },
  );
}
