"use client";

import { ActivityIcon, ChevronRightIcon, FolderIcon, HouseIcon, MessageCircleIcon } from "lucide-react";
import { useApp } from "../AppProvider";
import { AppHeader, Eyebrow, Page, Section, Tracker, TwoColumns } from "../shared";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card, CardTitle, cardVariants } from "../ui/card";
import { Switch } from "../ui/switch";
import { cn } from "@/lib/utils";
import type { View } from "@/lib/data";

const PERFILES = [
  ["Rosa", "R"],
  ["Yo", "L"],
  ["Agregar", "+"],
];
const AVISOS = ["Citas", "Estudios pendientes", "Medicamentos"];
const ESTUDIOS = [
  { fecha: "12 NOV", t: "Química sanguínea", estado: "En expediente" },
  { fecha: "12 NOV", t: "Examen de orina", estado: "En expediente" },
  { fecha: "ANTES 5 DIC", t: "Control", estado: "Pendiente", pendiente: true },
];
const TABS: { v: View; t: string; icon: typeof HouseIcon }[] = [
  { v: "inicio", t: "Inicio", icon: HouseIcon },
  { v: "mensajes", t: "Mensajes", icon: MessageCircleIcon },
  { v: "mi-atencion", t: "Mi Atención", icon: FolderIcon },
];

export default function MiAtencion() {
  const { doctor, perfil, setPerfil, avisos, toggleAviso, toast, go, openCam } = useApp();

  return (
    <Page flush>
      <AppHeader className="justify-between">
        <span className="flex flex-col leading-tight">
          <b className="text-xl tracking-[-.4px]">Mi Atención</b>
          <span className="text-xs font-bold text-muted-foreground">Cuenta Lymbika · válida en toda la red</span>
        </span>
        <span className="flex items-center gap-1">
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Secciones">
            {TABS.map(({ v, t, icon: Icon }) => (
              <Button
                key={v}
                variant={v === "mi-atencion" ? "secondary" : "ghost"}
                size="sm"
                aria-current={v === "mi-atencion" ? "page" : undefined}
                onClick={() => go(v)}
              >
                <Icon className="size-4.5" />
                {t}
              </Button>
            ))}
          </nav>
          <Badge className="ml-2">Face ID</Badge>
        </span>
      </AppHeader>

      <TwoColumns
        left={
          <>
          {/* ---------- perfiles ---------- */}
          <Section className="flex gap-4">
            {PERFILES.map(([nombre, ini], i) => {
              const on = i === perfil;
              return (
                <button
                  key={nombre}
                  className="flex flex-col items-center gap-1.5 text-foreground"
                  aria-pressed={i < 2 ? on : undefined}
                  onClick={() => (i === 2 ? toast("Agrega a un familiar para manejar su atención desde aquí.") : setPerfil(i))}
                >
                  <span
                    className={cn(
                      "flex size-14 items-center justify-center rounded-full border-[2.5px] text-lg font-extrabold",
                      on ? "border-primary bg-secondary text-primary" : "border-border bg-card text-muted-foreground"
                    )}
                  >
                    {ini}
                  </span>
                  <span className="text-xs font-extrabold">{nombre}</span>
                </button>
              );
            })}
          </Section>

          <Section>
            <Card variant="gradient">
              <div className="flex items-center justify-between">
                <Eyebrow>{perfil === 0 ? "SIGUIENTE PASO DE ROSA" : "TU SIGUIENTE PASO"}</Eyebrow>
                <Badge variant="pink">Faltan 12 días</Badge>
              </div>
              <div className="mt-2 text-xl leading-tight font-extrabold">Estudios de control antes del 5 de diciembre</div>
              <div className="mt-1 text-sm font-semibold">Indicado por la Dra. Ana Karen · seguimiento el 8 dic</div>
              <div className="mt-2 text-xs font-bold">La Red Lymbika compara precios de laboratorio por ti.</div>
              <div className="mt-2.5 flex gap-2">
                <Button size="sm" className="flex-1" onClick={() => toast("El equipo te manda 3 opciones de laboratorio con precio.")}>
                  Comparar laboratorios
                </Button>
                <Button size="sm" variant="outline" onClick={() => openCam("mi-atencion")}>
                  Ya los tengo
                </Button>
              </div>
            </Card>
          </Section>

          <Section>
            <button className={cn(cardVariants(), "flex w-full items-center gap-3.5 text-left text-foreground")} onClick={() => go("mi-control")}>
              <span className="flex size-13 shrink-0 items-center justify-center rounded-2xl bg-pink-tint text-pink">
                <ActivityIcon className="size-6.5" />
              </span>
              <span className="flex flex-1 flex-col gap-0.5">
                <Eyebrow>NUEVO · TÚ LLEVAS EL CONTROL</Eyebrow>
                <b className="text-lg">Dile tu presión y tu peso por audio</b>
                <span className="text-sm font-semibold text-muted-foreground">La doctora ve tu evolución antes de tu cita</span>
              </span>
              <ChevronRightIcon className="size-5 shrink-0" />
            </button>
          </Section>

          <Section>
            <Card>
              <div className="flex items-baseline justify-between">
                <span className="flex items-center gap-2">
                  <CardTitle>Tu receta</CardTitle>
                  <Badge>Red Lymbika</Badge>
                </span>
                <b className="text-sm text-success">Llega hoy, 6 a 7 pm</b>
              </div>
              <Tracker total={3} done={2} />
              <div className="mt-1.5 flex justify-between text-xs font-bold text-muted-foreground">
                <span>Surtida</span>
                <span className="text-foreground">En camino</span>
                <span>Entregada</span>
              </div>
              <div className="mt-2.5 text-sm font-semibold text-muted-foreground">4 medicamentos · precio de proveedor · pago al recibir</div>
            </Card>
          </Section>

          </>
        }
        right={
          <>
          <Section>
            <Card>
              <CardTitle>Estudios en el tiempo</CardTitle>
              <div className="mt-3 flex gap-2 overflow-x-auto">
                {ESTUDIOS.map((e) => (
                  <Card
                    key={e.t}
                    variant="tile"
                    padding="sm"
                    className={cn("min-w-30 text-sm leading-tight font-extrabold", e.pendiente && "border-[1.5px] border-dashed border-primary bg-secondary")}
                  >
                    <small className={cn("block text-xs", e.pendiente ? "text-primary" : "text-muted-foreground")}>{e.fecha}</small>
                    {e.t}
                    <small className="mt-1.5 block text-xs text-muted-foreground">{e.estado}</small>
                  </Card>
                ))}
              </div>
              <div className="mt-2.5 text-xs font-semibold text-muted-foreground">La doctora interpreta los resultados en consulta.</div>
            </Card>
          </Section>

          <Section>
            <Card>
              <CardTitle>Avisos por WhatsApp</CardTitle>
              {AVISOS.map((t, i) => (
                <div key={t} className="flex min-h-12 items-center justify-between">
                  <span className="font-bold">{t}</span>
                  <Switch checked={avisos[i]} onCheckedChange={() => toggleAviso(i)} aria-label={t} />
                </div>
              ))}
            </Card>
          </Section>

          <Section className="pb-4.5 lg:pb-16">
            <Card variant="tint" className="flex flex-col gap-2.5">
              <b>¿Necesitas algo?</b>
              <div className="flex gap-2">
                <Button size="sm" className="flex-1" onClick={() => go("mensajes")}>
                  Mandar audio
                </Button>
                <Button asChild size="sm" variant="outline" className="flex-1">
                  <a href={doctor.tel}>Llamar</a>
                </Button>
              </div>
            </Card>
          </Section>

          </>
        }
      />
      {/* ---------- navegación inferior ---------- */}
      <nav className="sticky bottom-0 z-15 flex justify-around border-t bg-card lg:hidden pt-2 pb-[calc(8px+env(safe-area-inset-bottom,0px))]">
        {TABS.map(({ v, t, icon: Icon }) => {
          const on = v === "mi-atencion";
          return (
            <button
              key={v}
              onClick={() => go(v)}
              aria-current={on ? "page" : undefined}
              className={cn("flex min-h-13 w-27.5 flex-col items-center gap-0.75 text-xs", on ? "font-extrabold text-primary" : "font-bold text-muted-foreground")}
            >
              <Icon className="size-6.5" />
              {t}
            </button>
          );
        })}
      </nav>
    </Page>
  );
}
