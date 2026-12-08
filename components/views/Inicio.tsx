"use client";

import { ActivityIcon, CalendarIcon, ChevronRightIcon, MapPinIcon, MessageCircleIcon, PillIcon } from "lucide-react";
import { useApp } from "../AppProvider";
import { GoogleWord, Stars, WhatsAppIcon } from "../icons";
import { AppHeader, BarButton, BottomBar, CheckItem, Container, DoctorAvatar, Eyebrow, Iso, Page, Quote, Section, SectionTitle, WaSquare, desktopWidth } from "../shared";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { toggleVariants } from "../ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "../ui/toggle-group";
import { cn } from "@/lib/utils";
import { IMG, precioCaso, waCaso, waEnglish, waServicio } from "@/lib/data";

const SLOTS_INICIO: [number, number][] = [
  [0, 4],
  [1, 0],
  [2, 6],
];

const PERKS = [
  { icon: PillIcon, t: "Medicamentos a precio preferencial", d: "Con su receta, en farmacia o a domicilio, en la red Lymbika." },
  { icon: ActivityIcon, t: "Seguimiento en Mi Atención", d: "Tu siguiente paso, tus estudios y tu control diario en un solo lugar." },
  { icon: MessageCircleIcon, t: "Te responde una persona", d: "El equipo de la doctora contesta por WhatsApp en minutos." },
];

export default function Inicio() {
  const app = useApp();
  const { doctor, stories, caso, setCaso, go, openCam, big, toggleBig, toast } = app;
  const { landing, legal } = doctor;
  const g = landing.google;
  const c = doctor.casos[caso] ?? doctor.casos[0];
  const precio = precioCaso(c, doctor);
  const { dias, horas } = doctor.agenda;
  const slots = SLOTS_INICIO.filter(([d, h]) => d < dias.length && h < horas.length);

  const leer = () => {
    if (!("speechSynthesis" in window)) return toast("Tu navegador no puede leer en voz alta.");
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(
      `${c.titulo}. ${c.ella.replace(/[“”]/g, "")} Incluye: ${c.incluye.join(". ")}. Precio: ${precio.replace("$", "")} pesos.`
    );
    u.lang = "es-MX";
    u.rate = 0.95;
    speechSynthesis.speak(u);
    toast("Leyendo en voz alta");
  };

  const ctaCaso = () => go(c.go);
  const botones = (
    <>
      <Button className="flex-[1.4]" onClick={() => go("horario")}>
        <CalendarIcon />
        Agendar cita
      </Button>
      <Button asChild variant="whatsapp" className="flex-1">
        <a href={waCaso(doctor, c)} target="_blank" rel="noopener">
          <WhatsAppIcon />
          WhatsApp
        </a>
      </Button>
    </>
  );
  const google = (
    <Badge variant="pill">
      <Stars />
      {g.calificacion} · {g.opiniones} opiniones en <GoogleWord />
    </Badge>
  );
  const credenciales = [
    ...(doctor.cedulaEsp ? [`Céd. esp. ${doctor.cedulaEsp}`] : []),
    "1.er lugar de su generación",
    "CMN del Noroeste",
    "Sin referencia médica",
    "Atiende en inglés",
  ];

  return (
    <Page>
      {/* ---------- encabezado ---------- */}
      <AppHeader className="justify-between">
        <span className="flex items-center gap-2.5">
          <DoctorAvatar className="size-10.5 border-2 border-[#E7DEFF]" />
          <span className="flex flex-col leading-tight">
            <b className="text-base">Dra. Ana Karen</b>
            <span className="text-sm font-bold text-muted-foreground">Nefróloga · Cd. Juárez</span>
          </span>
        </span>
        <span className="flex items-center gap-2">
        <Button size="sm" className="hidden rounded-full px-4 lg:inline-flex" onClick={() => go("horario")}>
          <CalendarIcon className="size-4.5" />
          Agendar cita
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="rounded-full px-3 text-base" aria-label="Opciones de lectura">
              Aa
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-55">
            <DropdownMenuCheckboxItem checked={big} onCheckedChange={toggleBig} onSelect={(e) => e.preventDefault()}>
              Letra grande
            </DropdownMenuCheckboxItem>
            <DropdownMenuItem onSelect={leer}>Escuchar en voz alta</DropdownMenuItem>
            <DropdownMenuItem asChild>
              <a target="_blank" rel="noopener" href={waEnglish(doctor)}>
                English · WhatsApp
              </a>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        </span>
      </AppHeader>

      {/* ---------- portada ---------- */}
      <div className="relative bg-white lg:border-b">
        <div className={cn(desktopWidth, "lg:grid lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-center lg:gap-12 lg:py-12")}>
        <div className="relative h-82.5 overflow-hidden bg-[#EEE] lg:order-2 lg:h-140 lg:rounded-3xl lg:shadow-hero">
          {doctor.fotos.portada && (
            <img
              src={doctor.fotos.portada.url}
              alt={doctor.fotos.portada.alt ?? "La Dra. Ana Karen Ramírez Iracheta en su consultorio"}
              className="size-full object-cover"
              style={{ objectPosition: doctor.fotos.portada.focal ?? "64% 30%" }}
            />
          )}
          <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full bg-white/90 py-1.25 pr-2.25 pl-1.5 text-xs font-extrabold text-navy shadow-[0_2px_8px_var(--shadow)]">
            <img src={IMG.iso} alt="" className="size-4.5" />
            Clínica digital · Lymbika
          </span>
          <svg className="absolute inset-x-0 -bottom-px h-14 w-full lg:hidden" viewBox="0 0 390 60" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 38 C 120 0, 250 72, 390 18 L390 60 L0 60Z" fill="#FFFFFF" />
            <path d="M0 38 C 120 0, 250 72, 390 18" stroke="var(--pink-soft)" strokeWidth="7" fill="none" />
          </svg>
        </div>
        <div className="px-4.5 pt-1 pb-1.5 text-navy lg:p-0">
          <h1 className="m-0 mb-2.5 text-4xl font-extrabold tracking-[-.5px] lg:mb-5 lg:text-5xl">
            CUIDAR TUS RIÑONES <span className="text-primary">A TIEMPO</span>
          </h1>
          <div className="text-base leading-tight font-extrabold lg:text-xl">{doctor.nombre}</div>
          <div className="mt-0.5 text-xs font-bold text-pink lg:text-sm">{landing.etiqueta} · {doctor.ubicacion}</div>
          <div className="mt-3.5 flex items-start gap-3.5 lg:mt-6 lg:gap-6">
            <div className="shrink-0">
              <div className="text-xs font-bold text-muted-foreground">Primera consulta</div>
              <div className="mt-1.5 inline-block rounded-2xl bg-navy px-4 py-1.5 text-4xl font-extrabold tracking-[-.5px] text-white ring-3 ring-pink-soft">
                {doctor.precioTxt} <small className="text-sm font-bold">MXN</small>
              </div>
            </div>
            <ul className="m-0 list-disc pl-4 text-xs leading-[1.4] lg:text-md font-medium [&_b]:font-extrabold [&_li]:mb-1.25">
              <li>
                <b>Plan por escrito</b> en 30 min
              </li>
              <li>
                <b>Medicamentos</b> a precio preferencial
              </li>
              <li>
                <b>Dudas por WhatsApp</b> después
              </li>
            </ul>
          </div>
          <a
            href={landing.mapas.maps}
            target="_blank"
            rel="noopener"
            className="mt-3.5 flex items-start gap-2 rounded-2xl bg-white/90 px-2.5 py-2 text-xs lg:mt-6 lg:max-w-md lg:px-3.5 lg:py-3 lg:text-sm leading-[1.35] shadow-[0_2px_10px_var(--shadow)]"
          >
            <span className="flex size-7.5 shrink-0 items-center justify-center rounded-full border-[1.5px] border-primary text-primary">
              <MapPinIcon className="size-4" />
            </span>
            <span>
              <b>
                {landing.consultorio} · {landing.hospital}
              </b>
              <br />
              Av. Paseo de la Victoria 4370 · <b className="text-primary">Cómo llegar ›</b>
            </span>
          </a>
          <div className="mt-7 hidden max-w-md flex-col items-start gap-4 lg:flex">
            <div className="flex w-full gap-2">{botones}</div>
            {google}
          </div>
        </div>
        </div>
      </div>

      <div className="lg:hidden">
        <Section className="flex gap-2 pt-4">{botones}</Section>
        <Section className="pt-2.5 text-center">{google}</Section>
      </div>

      {/* ---------- historias ---------- */}
      <div className={cn("no-scrollbar flex gap-3 overflow-x-auto px-3 pt-4 pb-1 lg:gap-5 lg:pt-8", desktopWidth)}>
        {stories.map((s, i) => (
          <button key={s.t} className="flex w-17 shrink-0 flex-col items-center gap-1.5 text-foreground" onClick={() => app.openStory(i)}>
            <span className="block size-17 rounded-full border-[2.5px] border-pink p-0.75">
              {s.img ? <img src={s.img} alt="" className="size-full rounded-full object-cover" /> : <span className="block size-full rounded-full bg-secondary" />}
            </span>
            <small className="text-xs font-bold whitespace-nowrap">{s.t}</small>
          </button>
        ))}
      </div>

      <Container className="lg:columns-2 lg:gap-10">
      {/* ---------- casos ---------- */}
      <Section spaced>
        {app.volvio && (
          <Badge variant="pink" className="mb-2.5 whitespace-normal">
            Qué gusto verte de nuevo · seguimos con tu caso: {c.chip}
          </Badge>
        )}
        <SectionTitle>¿Qué te está pasando?</SectionTitle>
        <ToggleGroup type="single" variant="chip" value={String(caso)} onValueChange={(v) => v && setCaso(+v)} aria-label="Elige tu caso">
          {doctor.casos.map((x, i) => (
            <ToggleGroupItem key={x.chip} value={String(i)}>
              {x.chip}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </Section>

      <Section>
        <Card variant="featured">
          <div className="text-xl leading-tight font-extrabold">{c.titulo}</div>
          <Quote className="mt-2.5">{c.ella}</Quote>
          <Eyebrow className="mt-3.5">{c.oferta.toUpperCase()}</Eyebrow>
          <div className="mt-2 flex flex-col gap-1.75">
            {c.incluye.map((x) => (
              <CheckItem key={x}>{x}</CheckItem>
            ))}
          </div>
          <div className="mt-3.5 flex items-baseline justify-between border-t pt-3">
            <b className="text-xl">{precio}</b>
            <span className="text-sm font-bold text-muted-foreground">{c.nota}</span>
          </div>
          <Button className="mt-3 w-full" onClick={ctaCaso}>
            {c.cta}
          </Button>
          {c.cta2 && c.go2 && (
            <Button
              variant="link"
              size="link"
              className="w-full justify-center text-foreground"
              onClick={() => (c.go2 === "scan" ? openCam("horario") : c.go2 && go(c.go2))}
            >
              {c.cta2}
            </Button>
          )}
        </Card>
      </Section>

      {/* ---------- horarios rápidos ---------- */}
      <Section>
        <Card>
          <div className="text-lg font-extrabold">Esta semana con la doctora</div>
          <div className="mt-2.5 flex gap-2">
            {slots.map(([d, h]) => (
              <button
                key={`${d}-${h}`}
                className={toggleVariants({ variant: "slot" })}
                onClick={() => {
                  app.setDia(d);
                  app.setHora(h);
                  if (c.go !== "horario") setCaso(0);
                  go("horario");
                }}
              >
                <b>
                  {dias[d].abbr} {dias[d].num}
                </b>
                <span>{horas[h]}</span>
              </button>
            ))}
          </div>
          <div className="mt-2 text-sm font-bold text-success">Confirmación inmediata, sin esperar respuesta.</div>
        </Card>
      </Section>

      {/* ---------- servicios ---------- */}
      <Section spaced>
        <SectionTitle>También atiende</SectionTitle>
        <Card padding="none" className="px-4 py-1">
          {doctor.servicios.map((s) => (
            <a key={s.svc} className="flex min-h-15.5 items-center gap-2.5 border-b last:border-b-0" target="_blank" rel="noopener" href={waServicio(doctor, s.svc)}>
              <span className="flex flex-1 flex-col leading-tight">
                <b className="text-base">{s.svc}</b>
                <small className="text-xs font-semibold text-muted-foreground">{s.desc}</small>
              </span>
              <ChevronRightIcon className="size-4.5 shrink-0 text-muted-foreground" />
            </a>
          ))}
        </Card>
      </Section>

      <Section spaced>
        <SectionTitle>Al ser su paciente</SectionTitle>
        <Card className="flex flex-col gap-3.5">
          {PERKS.map(({ icon: Icon, t, d }) => (
            <div key={t} className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                <Icon className="size-4.5" />
              </span>
              <span className="flex flex-col gap-0.5 leading-[1.35]">
                <b className="text-base">{t}</b>
                <small className="text-sm font-semibold text-muted-foreground">{d}</small>
              </span>
            </div>
          ))}
          <Button variant="outline" size="sm" onClick={() => go("mi-atencion")}>
            Ver cómo es Mi Atención
          </Button>
        </Card>
      </Section>

      <Section spaced>
        <SectionTitle>Por qué confiar</SectionTitle>
        <Card>
          <div className="mb-2 flex items-center gap-2">
            <Stars className="text-lg" />
            <b>{g.calificacion}</b>
            <span className="text-sm font-bold text-muted-foreground">
              en <GoogleWord />
            </span>
          </div>
          <div className="text-base leading-normal font-semibold">“Excelente nefróloga. Muy profesional, dedicada y con un trato humano excepcional.”</div>
          <a href={g.url} target="_blank" rel="noopener" className="mt-2 block text-sm font-extrabold text-primary">
            Reseña de <GoogleWord /> · Ver las {g.opiniones} opiniones ›
          </a>
          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {credenciales.map((t) => (
              <Badge key={t}>{t}</Badge>
            ))}
          </div>
        </Card>
      </Section>

      </Container>

      {/* ---------- pie ---------- */}
      <Container className="lg:mt-10 lg:flex lg:flex-wrap lg:items-center lg:gap-x-6 lg:border-t lg:py-4">
      <div className="flex items-center gap-2.5 px-4 pt-4.5 text-xs leading-[1.4] font-bold text-muted-foreground lg:mr-auto lg:px-0 lg:pt-0">
        <Iso className="size-6.5 shrink-0" />
        <span>
          Clínica digital impulsada por Lymbika ·{" "}
          <a href={legal.privacidadUrl} target="_blank" rel="noopener" className="underline">
            Aviso de privacidad
          </a>
          {legal.cofepris && <> · {legal.cofepris}</>}
        </span>
      </div>
      {(doctor.instagram || doctor.facebook) && (
        <Section className="flex gap-4 pt-1.5 lg:pt-0">
          {doctor.instagram && (
            <Button asChild variant="link" size="link">
              <a href={doctor.instagram} target="_blank" rel="noopener">
                Instagram
              </a>
            </Button>
          )}
          {doctor.facebook && (
            <Button asChild variant="link" size="link">
              <a href={doctor.facebook} target="_blank" rel="noopener">
                Facebook
              </a>
            </Button>
          )}
        </Section>
      )}
      <Section className="pt-1.5 lg:pt-0">
        <Button asChild variant="link" size="link">
          <a href={doctor.perfilLymbika} target="_blank" rel="noopener">
            Ver como aparece en lymbika.com
          </a>
        </Button>
      </Section>

      </Container>

      <BottomBar mobileOnly>
        <BarButton title={c.cta} onClick={ctaCaso} />
        <WaSquare />
      </BottomBar>
    </Page>
  );
}
