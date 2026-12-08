"use client";

import type { ComponentProps, ReactNode } from "react";
import { CheckIcon, ChevronLeftIcon } from "lucide-react";
import { IMG, waCaso } from "@/lib/data";
import { cn } from "@/lib/utils";
import { useApp } from "./AppProvider";
import { WhatsAppIcon } from "./icons";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";

/* ======================= Estructura de página ======================= */

/*
 * Diseño adaptable: el móvil es la base (columna de 440 px).
 * Desde `lg` (≥1024 px) el contenido se centra en un ancho máximo y se reparte en columnas.
 */

/** Ancho máximo y márgenes del contenido en escritorio. */
export const desktopWidth = "lg:mx-auto lg:w-full lg:max-w-6xl lg:px-8";

/** Contenedor de cada pantalla. `flush` quita el espacio reservado para la barra inferior. */
export function Page({ children, flush, className }: { children: ReactNode; flush?: boolean; className?: string }) {
  return <section className={cn("min-h-full", flush ? "pb-0" : "pb-27.5 lg:pb-16", className)}>{children}</section>;
}

/** Envuelve contenido para darle el ancho de escritorio. */
export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn(desktopWidth, className)}>{children}</div>;
}

/**
 * Dos columnas en escritorio; en móvil las columnas se apilan en orden (primero `left`, luego `right`).
 * `ratio` controla el ancho relativo de las columnas.
 */
export function TwoColumns({
  left,
  right,
  ratio = "equal",
  stickyLeft,
  className,
}: {
  left: ReactNode;
  right: ReactNode;
  ratio?: "equal" | "wide-right" | "wide-left";
  /** La columna izquierda se queda fija al hacer scroll (escritorio). */
  stickyLeft?: boolean;
  className?: string;
}) {
  const cols = {
    equal: "lg:grid-cols-2",
    "wide-right": "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]",
    "wide-left": "lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]",
  }[ratio];
  return (
    <div className={cn(desktopWidth, "lg:grid lg:gap-x-10 lg:pt-4", !stickyLeft && "lg:items-start", cols, className)}>
      <div className="min-w-0">
        <div className={cn(stickyLeft && "lg:sticky lg:top-24")}>{left}</div>
      </div>
      <div className="min-w-0">{right}</div>
    </div>
  );
}

/** Encabezado fijo translúcido. */
export function AppHeader({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <header className="sticky top-[env(safe-area-inset-top,0px)] z-20 border-b bg-white/85 backdrop-blur-md backdrop-saturate-150">
      <div className={cn("flex h-15.5 items-center gap-2.5 px-3 lg:h-18", desktopWidth, className)}>{children}</div>
    </header>
  );
}

/** Encabezado con botón de volver. `home` regresa siempre al inicio. */
export function TopBar({ title, children, home }: { title?: string; children?: ReactNode; home?: boolean }) {
  const { back, go } = useApp();
  return (
    <AppHeader>
      <Button variant="ghost" size="icon" onClick={() => (home ? go("inicio") : back())} aria-label={home ? "Inicio" : "Volver"}>
        <ChevronLeftIcon className="size-5.5" />
      </Button>
      {title ? <span className="text-lg font-extrabold">{title}</span> : children}
    </AppHeader>
  );
}

/** Bloque de contenido con el margen lateral estándar. `spaced` = más aire arriba (para secciones con título). */
export function Section({ children, spaced, className, ...rest }: ComponentProps<"div"> & { spaced?: boolean }) {
  return (
    <div className={cn("px-3 lg:break-inside-avoid lg:px-0", spaced ? "pt-5.5 lg:pt-8" : "pt-3.5 lg:pt-4", className)} {...rest}>
      {children}
    </div>
  );
}

export function SectionTitle({ children, className }: { children: ReactNode; className?: string }) {
  return <h2 className={cn("m-0 mb-2.5 text-xl font-extrabold tracking-tight", className)}>{children}</h2>;
}

/** Etiqueta pequeña en mayúsculas (rosa). */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("text-xs font-extrabold tracking-[1.1px] text-pink", className)}>{children}</div>;
}

/**
 * Barra con las acciones principales.
 * Móvil: flota fija abajo. Escritorio: queda en línea al final de su columna
 * (o se oculta con `mobileOnly` cuando la página ya muestra esas acciones arriba).
 */
export function BottomBar({ children, mobileOnly }: { children: ReactNode; mobileOnly?: boolean }) {
  return (
    <div
      className={cn(
        "sticky bottom-[calc(12px+env(safe-area-inset-bottom,0px))] z-15 mx-3 mt-4 flex gap-2 rounded-3xl border bg-card p-2 shadow-float",
        "lg:static lg:mx-0 lg:mt-6 lg:shadow-card",
        mobileOnly && "lg:hidden"
      )}
    >
      {children}
    </div>
  );
}

/** Botón de la barra inferior con título y subtítulo opcional. */
export function BarButton({ title, sub, ...props }: ComponentProps<typeof Button> & { title: ReactNode; sub?: ReactNode }) {
  return (
    <Button size="bar" {...props}>
      <span>{title}</span>
      {sub && <small>{sub}</small>}
    </Button>
  );
}

/** Botón cuadrado de WhatsApp con el mensaje del caso actual. */
export function WaSquare() {
  const { caso, doctor } = useApp();
  return (
    <Button asChild variant="whatsapp" size="square">
      <a href={waCaso(doctor, doctor.casos[caso] ?? doctor.casos[0])} target="_blank" rel="noopener" aria-label="Escribir al asistente de la doctora por WhatsApp">
        <WhatsAppIcon />
      </a>
    </Button>
  );
}

/* ======================= Piezas de contenido ======================= */

/** Foto de la doctora (desde la API) con iniciales de respaldo. */
export function DoctorAvatar({ className }: { className?: string }) {
  const { doctor } = useApp();
  return (
    <Avatar className={cn("size-9", className)}>
      <AvatarImage src={doctor.avatar ?? undefined} alt="" className="object-cover" />
      <AvatarFallback className="bg-secondary font-extrabold text-primary">AK</AvatarFallback>
    </Avatar>
  );
}

/** Cita textual de la doctora con su foto. */
export function Quote({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-start gap-2.5 rounded-2xl bg-secondary p-3 text-base leading-[1.45] font-semibold", className)}>
      <DoctorAvatar />
      <span>{children}</span>
    </div>
  );
}

/** Paso numerado. */
export function Step({ n, children }: { n: number; children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border bg-card p-3.5 shadow-soft">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary font-extrabold text-primary-foreground">{n}</span>
      <span className="text-base leading-[1.45] font-semibold">{children}</span>
    </div>
  );
}

export function Steps({ items }: { items: string[] }) {
  return (
    <div className="flex flex-col gap-2">
      {items.map((t, i) => (
        <Step key={i} n={i + 1}>
          {t}
        </Step>
      ))}
    </div>
  );
}

/** Elemento de lista con palomita. */
export function CheckItem({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-2.25 text-md leading-[1.4] font-semibold">
      <CheckIcon className="mt-0.5 size-4.5 shrink-0 text-primary" strokeWidth={2.6} />
      <span>{children}</span>
    </div>
  );
}

/** Fila etiqueta / valor (resúmenes). */
export function KeyValue({ k, children }: { k: string; children: ReactNode }) {
  return (
    <div className="mt-1.5 flex gap-2.5 rounded-md bg-muted px-2.5 py-2">
      <b className="w-18 shrink-0 text-sm text-muted-foreground">{k}</b>
      <span className="text-md font-extrabold">{children}</span>
    </div>
  );
}

/** Barra de progreso por segmentos. */
export function Tracker({ total, done, className }: { total: number; done: number; className?: string }) {
  return (
    <div className={cn("mt-3 flex gap-1", className)}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={cn("h-1.5 flex-1 rounded-full transition-colors duration-400", i < done ? "bg-primary" : "bg-border")} />
      ))}
    </div>
  );
}

/** Pregunta frecuente. */
export function Faq({ q, a }: { q: string; a: string }) {
  return (
    <div className="rounded-3xl border bg-card p-4.5 shadow-card">
      <b>{q}</b>
      <div className="mt-1 font-semibold text-muted-foreground">{a}</div>
    </div>
  );
}

/** Isotipo de Lymbika (claro / oscuro). */
export function Iso({ className }: { className?: string }) {
  return (
    <>
      <img className={cn("block dark:hidden", className)} src={IMG.iso} alt="" />
      <img className={cn("hidden dark:block", className)} src={IMG.isoBlanco} alt="" />
    </>
  );
}
