# Landing · Dra. Ana Karen Ramírez Iracheta

Sitio de la nefróloga Dra. Ana Karen Ramírez Iracheta (Ciudad Juárez), dentro de la red Lymbika.
Hecho con **Next.js 16** (App Router, TypeScript), **Tailwind CSS 4** y **shadcn/ui**.

Lo que falta por hacer está en [PENDIENTES.md](PENDIENTES.md).

## Requisitos

- Node.js 22 o superior
- npm

## Instalar y correr

```bash
npm install
npm run dev
```

Abre http://localhost:3000. Para verlo en el celular, usa la dirección "Network" que muestra la terminal (misma red Wi‑Fi).

Otros comandos:

```bash
npm run build   # compilación de producción
npm start       # sirve la compilación (después de build)
```

## De dónde salen los datos

- **API de Lymbika (Strapi):** precio, horario de atención, WhatsApp, teléfono, cédula, nombre, ubicación, descripción, redes, reseñas y fotos de la doctora. Se consulta en [lib/doctor.ts](lib/doctor.ts).
  - Las fotos son: portada (`mainImage`), el retrato (`image`) y, buscadas por nombre en `gallery`, `doctora`, `procedimiento`, las miniaturas de las historias y el video de "¿Diabetes?" (lista en `GALERIA`, [lib/doctor.ts](lib/doctor.ts)).
  - La página guarda la respuesta y la vuelve a pedir **cada hora**: un cambio en el CMS tarda hasta una hora en verse.
- **Si la API no responde** (espera hasta 60 segundos):
  - en el sitio publicado se sigue mostrando la última versión buena y se reintenta en la siguiente visita;
  - al compilar o en local se usan los valores de `DEFAULTS` en [lib/doctor.ts](lib/doctor.ts) y las fotos locales de `public/img/`. Para comprobar que las fotos llegan de la API, se puede poner `USAR_RESPALDO_LOCAL = false` temporalmente.
- **Contenido editable (CMS):** casos, historias, consultorio y calificación de Google vienen de los campos `landing*` del doctor; las preguntas, del grupo de `faq-group` ligado en `landingFaq`; "También atiende", de los servicios médicos de sus tarifas (`service_rates`); los avisos legales (COFEPRIS, privacidad), de `site-config`. Se convierten en [lib/contenido.ts](lib/contenido.ts), que también guarda el texto original como respaldo para lo que el CMS no tenga.
- **Contenido fijo:** el resto de los textos (pasos, beneficios, Mi Control…) está en [lib/data.ts](lib/data.ts) y en cada pantalla.
- **Probar contra el Strapi local:** `LYMBIKA_API_URL=http://localhost:1337` en `.env.local` (ver [.env.example](.env.example)).

## Estructura

```
app/                 páginas (una carpeta por pantalla) y estilos globales
  api/revalidate/    ruta para actualizar al guardar en el CMS (sin configurar todavía)
  sitemap.ts, robots.ts, opengraph-image.tsx   SEO e imagen para compartir en redes
assets/fonts/        tipografía de la marca para la imagen de redes
components/
  ui/                componentes de shadcn/ui adaptados a la marca
  views/             cada pantalla (Inicio, Creatinina, Catéter, Agenda, Cita, Mensajes, Mi Atención, Mi Control)
  shared.tsx         piezas comunes (encabezado, secciones, barra inferior, columnas de escritorio)
  AppProvider.tsx    estado compartido entre pantallas
lib/
  doctor.ts          consulta a la API y datos de respaldo
  data.ts            contenido fijo
  sitio.ts           dirección del sitio, consultorio y metadata de cada página (SEO)
  validacion.ts      reglas del formulario de cita
public/img/          logo de Lymbika y copias de respaldo de las fotos del CMS
```

**Diseño:** los colores, tamaños de letra, radios y sombras están en [app/globals.css](app/globals.css). La base es móvil; desde 1024 px el contenido pasa a dos columnas.

## Variables de entorno

Ver [.env.example](.env.example).

| Variable | Para qué | ¿Obligatoria? |
|---|---|---|
| `REVALIDATE_SECRET` | Contraseña de la ruta `/api/revalidate`, que actualiza el sitio en cuanto se guarda algo en el CMS. | No. Sin ella el sitio se actualiza solo cada hora. |

## Cómo publicar

El sitio está en **Vercel** (https://www.drakareniracheta.com), conectado al repositorio de GitHub: cada `git push` a `main` publica una versión nueva.
Si cambia el dominio, actualiza `SITE_URL` en [lib/sitio.ts](lib/sitio.ts).

Cada vez que publiques:

1. **Despierta la API.** Está en Render y se apaga cuando nadie la usa; al despertar puede tardar 30–60 segundos, y si la compilación no recibe respuesta en 60 publica los datos de respaldo hasta la siguiente actualización. Abre esta dirección en el navegador y espera a que cargue:
   https://lymbika-backend.onrender.com/api/doctors?filters[slug][$eq]=dra-ana-karen-ramirez-iracheta&populate=*
2. **Publica.** En Vercel basta con subir los cambios a GitHub (`git push`); cada publicación empieza de cero.
   Si compilas en tu computadora, **borra antes la carpeta `.next`**: ahí Next.js guarda respuestas viejas de la API y podrían colarse en la compilación.
3. **Revisa el sitio publicado:** fotos, precio y horario de la agenda deben coincidir con el CMS.

Opcional: para que los cambios del CMS se vean en segundos y no en una hora, configura `REVALIDATE_SECRET` y el webhook de Strapi (pasos en [PENDIENTES.md](PENDIENTES.md), sección Técnico).
