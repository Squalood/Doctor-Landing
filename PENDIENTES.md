# Pendientes · Landing Dra. Ana Karen

Lista de lo que falta para pasar de prototipo a sitio en producción.
Marca cada punto con `[x]` cuando quede resuelto.

**Prioridad:** 🔴 bloquea la publicación · 🟡 importante · 🟢 mejora

---

Los pasos para instalar, correr y publicar el proyecto están en el [README](README.md).

## 1. Diseño y experiencia

- [x] Migración a shadcn/ui + Tailwind CSS con un sistema de diseño unificado (colores, tipografía, radios, sombras).
- [x] Versión de escritorio (≥1024 px) en dos columnas, sin cambiar la versión móvil.
- [ ] 🟡 **Diseño para tablet (768–1023 px).** Hoy en ese rango se ve la columna móvil centrada (440 px). Definir una distribución intermedia, por ejemplo dos columnas más angostas o tarjetas en cuadrícula. Se agrega con el prefijo `md:` en los mismos componentes (`Container`, `TwoColumns` en [components/shared.tsx](components/shared.tsx)).
- [ ] 🟡 **Probar en navegador real lo interactivo**, que solo se verificó con capturas: menú "Aa" (letra grande, leer en voz alta), historias (avance, video con sonido), cámara simulada, avisos emergentes, selectores de día y hora, interruptores.
- [ ] 🟡 **Probar en dispositivos reales:** iPhone (Safari, zona del notch), Android (Chrome), y escritorio en Chrome, Safari, Firefox y Edge.
- [ ] 🟢 **Modo oscuro.** Los colores ya están definidos (clase `.dark` en [app/globals.css](app/globals.css)), pero no se activa. Decidir si se usa y cómo (automático según el sistema o con un botón).
- [ ] 🟢 **Foto de perfil.** La foto que manda la API es de medio cuerpo y en los círculos pequeños la cara se ve chica. Subir al CMS un retrato más cerrado.
- [ ] 🟢 **Revisión visual de la escala tipográfica unificada:** algunos títulos pasaron de 17 a 18 px y algunos textos de 13.5 a 13 px.

## 2. Datos del CMS (Lymbika)

- [x] **Contenido editable en el CMS (fase 1):** el doctor tiene campos nuevos `landing` (etiqueta, consultorio, hospital, mapa, calificación de Google, aviso de urgencias), `landingCasos`, `landingHistorias` y `landingFaq` (relación a un grupo de `faq-group`); "También atiende" sale de los servicios médicos de sus tarifas (`service_rates`); `site-config` tiene `avisoCofepris` y `avisoPrivacidadUrl`. La landing los lee en [lib/contenido.ts](lib/contenido.ts). Mientras un campo esté vacío se usa el texto original (respaldo), así que se puede capturar poco a poco.
  - [ ] 🔴 Desplegar el backend (`git push` en Lymbika-Backend) **antes** que la landing: la landing pide esos campos y un backend sin ellos responde error (el sitio publicado conserva la versión anterior hasta que el backend esté listo).
  - [ ] 🟡 Ligar un grupo de preguntas en `landingFaq` (en producción ya existen `faq-clinica-renal` y `faq-colocacion-de-cateter`). Las 3 preguntas actuales de Creatinina (referencia, duración, inglés) no están en ningún grupo.
  - [ ] 🟢 Servicios que la landing mostraba y no existen en el CMS: **Diálisis peritoneal** y **Atención en hospitalización**. Para que salgan en "También atiende", darlos de alta en `medical-service` con una tarifa ligada a la doctora.
  - [ ] 🟡 Capturar el contenido en el admin de producción (o cargar el texto actual con un script).
  - [ ] 🟢 La dirección de la calle ("Av. Paseo de la Victoria 4370") sigue escrita en el código: `hospital` no tiene campo de dirección.
  - [ ] 🟢 Las descripciones de SEO de Catéter y Agenda mencionan "Consultorio 631, Hospital Star Médica" fijo ([app/cateter/page.tsx](app/cateter/page.tsx), [app/horario/page.tsx](app/horario/page.tsx)).

Ya vienen de la API: precio, horario de atención (días y horas de la agenda), WhatsApp, teléfono, cédula, nombre, ubicación, descripción, web, Instagram, Facebook, reseñas y el enlace al perfil en lymbika.com.

- [x] **Nombre y ciudad sin acentos:** la API manda "Dra Ana Karen Ramirez Iracheta" y "Ciudad Juarez, Chih.". La página ya los corrige (`corregirOrtografia` en [lib/doctor.ts](lib/doctor.ts)) a "Dra. Ana Karen Ramírez Iracheta" y "Ciudad Juárez, Chih.".
  - [ ] 🟢 Corregirlos también en el CMS: Lymbika los muestra en otros lugares (por ejemplo, su perfil en lymbika.com). Si el CMS cambia el nombre a otra palabra sin acento, agregarla a `ORTOGRAFIA`.
- [ ] 🔴 **Idiomas:** `languagesSpoken` dice solo "Español", pero la landing dice "Atiende en inglés", tiene la opción "English · WhatsApp" y una pregunta frecuente que lo confirma. Confirmar con la doctora y corregir el que esté mal.
- [ ] 🟡 **Duración de la consulta:** la landing dice 30 minutos y `service_rates` dice 60.
- [ ] 🟡 **Horario:** la clínica dice "Lunes a Viernes 14:00–20:00" y el perfil "Martes a Viernes 15:00–20:00". La agenda usa el del perfil.
- [x] **Tarifas con nombre:** las 12 tarifas de `service_rates` ya tienen servicio y título. Ojo: su `price` está sin el IVA de 8 % ($1,111.11 = $1,200), por eso la landing usa `priceCon` para la consulta, igual que lymbika.com.
- [ ] 🟡 **Precio de "Segunda opinión":** aparece como `[precio por confirmar]` (respaldo en [lib/contenido.ts](lib/contenido.ts)). Se corrige con el campo `precioTexto` del caso en el CMS.
- [ ] 🟢 **Calificación de Google:** ya se edita en el CMS (`landing.googleCalificacion` y `googleOpiniones`), pero a mano. Actualizarla periódicamente o traerla de la API de Google Places.
- [ ] 🟢 **Clínica sin ligar:** el doctor ya no tiene `clinic` en el CMS (llega vacío). La landing usa el WhatsApp de respaldo, que es el mismo número; revisar si se desligó a propósito.
- [ ] 🟢 **Contenido sin usar de la API:** `videos` (2 Shorts de YouTube), `bannerImage` y el resto de fotos de `gallery`.

### Fotos

- [x] **Fotos de la doctora desde la API:**
  - portada (`mainImage`): portada de Inicio, cabecera de Creatinina, historia "1.ª consulta" e imagen al compartir en redes;
  - `doctora.jpg` y `procedimiento.jpg`: se buscan por nombre en `gallery`. Si cambian ese nombre en el CMS, actualizar `GALERIA` en [lib/doctor.ts](lib/doctor.ts);
  - retrato (`image`): avatares.
- [x] **Respaldo local:** si la API no responde al compilar o falta alguna foto en el CMS, se usan las copias de `public/img/` (fotos de la doctora, miniaturas de historias, imagen y video de "¿Diabetes?"). Si en el CMS cambian una foto, la copia local no se actualiza sola: reemplazarla también si se quiere que el respaldo coincida.
- [x] Borradas las fotos locales que ya no se usaban (`hero.jpg`, `doctora-escribiendo.jpg`).
- [x] **Fotos de las historias en el CMS:** `story-conocela`, `story-consulta`, `doctora-mini`, `video-poster` y `video-diabetes.mp4` se buscan por nombre en `gallery` (`GALERIA` en [lib/doctor.ts](lib/doctor.ts)). Solo el logo de Lymbika sigue en `public/img/`, porque es igual para todos los doctores.
  - [ ] 🟢 Limpiar la galería del CMS: `doctora.jpg` y `procedimiento.jpg` están subidas dos veces (se usa la primera) y `avatar.jpg` no se usa (el retrato sale del campo `image`).
  - [ ] 🟢 A futuro: un componente repetible de "historias" en Strapi (título, miniatura, cuadros con imagen, video o texto, botón y caso), para editar las historias sin tocar el código.
- [ ] 🟢 **Encuadre y texto alternativo en el CMS:** llenar `focalPoint` (la página ya lo usa para encuadrar la foto) y `alternativeText` en cada imagen.

## 3. Funciones que hoy son simuladas

Todo esto se ve funcionando, pero no hace nada real todavía.

- [ ] 🔴 **Agendar cita.** "Confirmar" solo muestra la pantalla de cita; no se guarda nada. Opciones: enviar al enlace real de reserva (`clinic.scheduleLink`, en alyus.ai) o conectar con la agenda real de la doctora.
- [ ] 🔴 **Horarios ocupados inventados.** Los días y horas salen del horario real, pero los "ocupados" son de ejemplo (`buildAgenda` en [lib/doctor.ts](lib/doctor.ts)); la API no informa citas tomadas.
- [x] **Formulario validado** (reglas en [lib/validacion.ts](lib/validacion.ts)): nombre y apellido; WhatsApp de 10 dígitos (acepta también +52, +52 1 y +1 de EE. UU.); la casilla de consentimiento empieza sin marcar y es obligatoria. Los errores salen bajo cada campo al salir de él o al pulsar "Confirmar", que lleva al primer campo con error. `normalizarWhatsApp` deja el número listo (por ejemplo `526561234567`) para cuando la cita se envíe de verdad.
- [ ] 🟡 **Chat:** las respuestas del "equipo" son automáticas y ficticias. Conectarlo a WhatsApp Business o a un sistema de mensajes real, o reemplazarlo por un botón directo a WhatsApp.
- [ ] 🟡 **Grabación de audio:** solo muestra un cronómetro; no graba (falta `MediaRecorder` y el envío).
- [ ] 🟡 **Escaneo de estudios:** la cámara es una animación; no toma fotos ni las sube.
- [ ] 🟡 **Mi Control:** el audio siempre "entiende" los mismos valores (138/88, 71.4 kg, 142); las metas y el historial son de ejemplo.
- [ ] 🟡 **Mi Atención:** perfiles (Rosa), fechas (5 y 8 de diciembre), receta y estudios son de ejemplo.
- [ ] 🟢 Botones que solo muestran un aviso: "Agregar a Wallet", "Agregar a calendario", "Comparar laboratorios", "Agrega a un familiar".
- [ ] 🟢 Interruptores sin efecto: lista de espera, compartir con un familiar, avisos por WhatsApp.
- [ ] 🟢 Día de la cita en vivo (fila de pacientes, "llegar a las 4:15 pm") y código QR: son decorativos.

## 4. Legal y confianza

- [ ] 🔴 **Aviso COFEPRIS:** se edita en `site-config.avisoCofepris` (es de Lymbika, no del doctor). Mientras esté vacío, el pie no lo muestra. lymbika.com usa "Aviso de publicidad COFEPRIS 2408022002A00006"; confirmar si aplica a esta landing.
- [x] **Aviso de privacidad:** el pie y el formulario enlazan a `site-config.avisoPrivacidadUrl` (respaldo: https://lymbika.com/privacidad).
- [ ] 🟡 **Avisos médicos:** revisar con la doctora los textos de urgencias ("llama al 911") y el de Mi Control.

## 5. Técnico

- [x] **Control de versiones:** el proyecto está en GitHub (https://github.com/Squalood/Doctor-Landing).
- [x] **Publicación:** en Vercel (plan Hobby) con el dominio https://www.drakareniracheta.com; la dirección sin "www" redirige a esa. Cada `git push` a `main` publica. Ver "Cómo publicar" en el [README](README.md).
  - [ ] 🟢 En Vercel → Settings → Domains, cambiar la redirección de `drakareniracheta.com` de 307 (temporal) a 308 (permanente): Google la toma mejor.
- [ ] 🟡 **Ruta de actualización al guardar en el CMS (`/api/revalidate`): probada en local, falta configurarla en Vercel y Strapi.** Sin configurarla, el sitio toma los cambios del CMS cada hora; con ella, en segundos (la primera visita después de guardar todavía ve la versión anterior; la siguiente, la nueva). Para activarla:
  1. Generar un secreto: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
  2. Ponerlo como variable de entorno `REVALIDATE_SECRET` en el hosting. Ver [.env.example](.env.example); en local ya existe `.env.local` con uno de prueba, que no se sube a git.
  3. En Strapi → Settings → Webhooks: URL `https://<dominio>/api/revalidate`, header `Authorization: Bearer <secreto>`, eventos de Entry y Media.
  4. Probar: `curl -X POST https://<dominio>/api/revalidate -H "Authorization: Bearer <secreto>"` debe responder `"revalidated": true`.
  Sin la variable, la ruta responde con error y el resto del sitio funciona igual.
- [ ] 🟡 **Imágenes:** se usan `<img>` simples. Pasar a `next/image` para optimizar tamaño y formato. El video de la historia pesa 1.1 MB.
- [x] **SEO** (dirección del sitio y consultorio en [lib/sitio.ts](lib/sitio.ts)):
  - `sitemap.xml` y `robots.txt` ([app/sitemap.ts](app/sitemap.ts), [app/robots.ts](app/robots.ts)): Inicio, Creatinina, Catéter y Agenda.
  - Título, descripción y enlace canónico propios en Creatinina, Catéter y Agenda. Cita, Mensajes, Mi Atención y Mi Control llevan "noindex" porque muestran datos de ejemplo.
  - Datos estructurados de médico (schema.org `Physician`) en Inicio ([app/page.tsx](app/page.tsx)): nombre, especialidad, teléfono, consultorio, cédula, precio y redes. Falta agregar el horario y la calificación de Google cuando estén confirmados (sección 2).
  - Imagen para redes de 1200×630 generada con la portada del CMS ([app/opengraph-image.tsx](app/opengraph-image.tsx)).
- [ ] 🟡 **Google Search Console:** dar de alta el dominio, enviar `https://www.drakareniracheta.com/sitemap.xml` y revisar los datos de médico con la [prueba de resultados enriquecidos](https://search.google.com/test/rich-results). Lo tiene que hacer alguien con acceso al dominio (pide verificarlo con un registro DNS).
- [ ] 🟢 **Vista previa en WhatsApp:** la imagen para redes pesa unos 650 KB y WhatsApp a veces no muestra imágenes grandes. Compartir el enlace en un chat y, si no sale la foto, reducirla.
- [ ] 🟡 **Medición:** analítica y registro de conversiones (clics en WhatsApp, citas agendadas, llamadas).
- [x] **API lenta al despertar (Render)** ([lib/doctor.ts](lib/doctor.ts)): la espera subió de 10 a 60 segundos, y si una actualización falla en el sitio publicado se conserva la última versión buena (antes se publicaban los datos de respaldo durante una hora). El respaldo solo se usa al compilar o en local. Probado con la API caída: la página sigue respondiendo con los datos de la API.
  - [ ] 🟢 Opcional: un servicio que visite la API cada 10 minutos para que no se duerma, o un plan de Render que no se apague. Ya no es necesario para la landing; ayudaría a otras páginas que usen la API.
- [ ] 🟢 **Calidad de código:** agregar ESLint y pruebas básicas.
- [ ] 🟢 **Accesibilidad:** pasar una auditoría (Lighthouse o axe): contraste, navegación con teclado, lectores de pantalla.
