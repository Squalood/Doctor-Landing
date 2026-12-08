"use client";

import { useEffect, useRef, useState } from "react";
import { useApp } from "../AppProvider";
import { BarButton, BottomBar, DoctorAvatar, Page, Section, TopBar, TwoColumns } from "../shared";
import { Button } from "../ui/button";
import { Card, CardTitle } from "../ui/card";
import { Checkbox } from "../ui/checkbox";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Separator } from "../ui/separator";
import { Switch } from "../ui/switch";
import { Textarea } from "../ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "../ui/toggle-group";
import { precioCaso } from "@/lib/data";
import { validarCita, type CampoCita } from "@/lib/validacion";

const fieldLabel = "flex flex-col items-stretch gap-1.5 text-sm leading-normal font-extrabold";

/** Mensaje de error bajo un campo; fuera del <label> para que no forme parte de su nombre. */
function ErrorCampo({ id, mensaje }: { id: string; mensaje?: string }) {
  if (!mensaje) return null;
  return (
    <p id={id} className="text-sm font-bold text-destructive">
      {mensaje}
    </p>
  );
}

export default function Horario() {
  const { doctor, caso, dia, hora, setDia, setHora, para, setPara, form, setForm, paginas, openCam, go, setCitaNueva } = useApp();
  const c = doctor.casos[caso] ?? doctor.casos[0];
  const { dias, horas, busy } = doctor.agenda;
  const precio = precioCaso(c, doctor);

  // motivo sugerido según el caso elegido
  useEffect(() => {
    if (!form.motivo) setForm({ motivo: c.motivo });
  }, []); // solo al entrar a la vista, como en el prototipo

  // si la hora elegida está ocupada ese día, toma la primera libre
  useEffect(() => {
    if (busy[dia].includes(hora)) {
      const libre = horas.findIndex((_, q) => !busy[dia].includes(q));
      if (libre >= 0) setHora(libre);
    }
  }, [dia, hora, setHora, busy, horas]);

  // validación: el error de un campo se muestra al salir de él o al intentar confirmar
  const errores = validarCita(form);
  const [tocados, setTocados] = useState<Set<CampoCita>>(new Set());
  const [intento, setIntento] = useState(false);
  const tocar = (campo: CampoCita) => setTocados((s) => (s.has(campo) ? s : new Set(s).add(campo)));
  const error = (campo: CampoCita) => (intento || tocados.has(campo) ? errores[campo] : undefined);
  const refs = {
    nombre: useRef<HTMLInputElement>(null),
    tel: useRef<HTMLInputElement>(null),
    acepta: useRef<HTMLButtonElement>(null),
  };

  const confirmar = () => {
    const primero = (["nombre", "tel", "acepta"] as const).find((campo) => errores[campo]);
    if (primero) {
      setIntento(true);
      const el = refs[primero].current;
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      el?.focus({ preventScroll: true });
      return;
    }
    setCitaNueva(true);
    go("cita");
  };

  return (
    <Page>
      <TopBar title="Agenda con la doctora" />
      <TwoColumns
        left={
          <>
          <Section>
            <Card className="flex items-center gap-3">
              <DoctorAvatar className="size-13" />
              <span className="flex flex-col leading-snug">
                <b className="text-base">{c.oferta}</b>
                <span className="text-sm font-bold text-muted-foreground">
                  {precio === "Precio total" ? "Valoración previa" : precio} · {doctor.landing.consultorio}
                </span>
              </span>
            </Card>
          </Section>

          <Section>
            <div className={fieldLabel}>
              ¿Para quién es la cita?
              <ToggleGroup type="single" variant="segment" value={para} onValueChange={(v) => v && setPara(v as "mi" | "fam")}>
                <ToggleGroupItem value="mi">Para mí</ToggleGroupItem>
                <ToggleGroupItem value="fam">Para un familiar</ToggleGroupItem>
              </ToggleGroup>
            </div>
          </Section>

          <Section>
            <Card>
              <CardTitle className="text-lg">Elige día y hora</CardTitle>
              <ToggleGroup type="single" variant="slot" className="mt-2.5" value={String(dia)} onValueChange={(v) => v && setDia(+v)} aria-label="Día">
                {dias.map((d, i) => (
                  <ToggleGroupItem key={i} value={String(i)} aria-label={d.largo}>
                    <b>{d.abbr}</b>
                    <span>{d.num}</span>
                    <small>{horas.length - busy[i].length} libres</small>
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              <ToggleGroup type="single" variant="time" className="mt-2.5" value={String(hora)} onValueChange={(v) => v && setHora(+v)} aria-label="Hora">
                {horas.map((h, i) => {
                  const ocupado = busy[dia].includes(i);
                  return (
                    <ToggleGroupItem key={h} value={String(i)} disabled={ocupado} aria-label={ocupado ? `${h} ocupado` : h}>
                      {h}
                    </ToggleGroupItem>
                  );
                })}
              </ToggleGroup>
              <div className="mt-2.5 text-sm font-bold text-success">Agenda real de la doctora · tu cita queda confirmada al instante.</div>
              <Separator className="mt-3" />
              <div className="mt-3 flex items-center gap-3">
                <span className="flex flex-1 flex-col leading-snug">
                  <b className="text-md">Avísame si se libera un horario antes</b>
                  <span className="text-xs font-semibold text-muted-foreground">Te escribimos por WhatsApp y lo tomas con un toque</span>
                </span>
                <Switch aria-label="Lista de espera" />
              </div>
            </Card>
          </Section>

          </>
        }
        right={
          <>
          <Section className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Label className={fieldLabel}>
                Nombre del paciente
                <Input
                  ref={refs.nombre}
                  autoComplete="name"
                  placeholder="Nombre y apellido"
                  maxLength={80}
                  value={form.nombre}
                  onChange={(e) => setForm({ nombre: e.target.value })}
                  onBlur={() => tocar("nombre")}
                  aria-invalid={!!error("nombre")}
                  aria-describedby={error("nombre") ? "error-nombre" : undefined}
                />
              </Label>
              <ErrorCampo id="error-nombre" mensaje={error("nombre")} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className={fieldLabel}>
                Tu WhatsApp
                <Input
                  ref={refs.tel}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="656 000 0000"
                  maxLength={20}
                  value={form.tel}
                  onChange={(e) => setForm({ tel: e.target.value })}
                  onBlur={() => tocar("tel")}
                  aria-invalid={!!error("tel")}
                  aria-describedby={error("tel") ? "error-tel" : undefined}
                />
              </Label>
              <ErrorCampo id="error-tel" mensaje={error("tel")} />
            </div>
            <Label className={fieldLabel}>
              ¿Qué está pasando?
              <Textarea rows={2} value={form.motivo} onChange={(e) => setForm({ motivo: e.target.value })} />
            </Label>
            <Button variant="outline" className="border-dashed" onClick={() => openCam("horario")}>
              {paginas ? `Estudios agregados · ${paginas} ${paginas === 1 ? "página" : "páginas"}` : "Agregar estudios (opcional)"}
            </Button>
            <div className="flex flex-col gap-1.5">
              <Label className="flex items-start gap-2.5 text-sm leading-[1.45] font-semibold text-muted-foreground">
                <Checkbox
                  ref={refs.acepta}
                  checked={form.acepta}
                  onCheckedChange={(v) => {
                    setForm({ acepta: v === true });
                    tocar("acepta");
                  }}
                  aria-invalid={!!error("acepta")}
                  aria-describedby={error("acepta") ? "error-acepta" : undefined}
                />
                <span>
                  Autorizo que el equipo de la Dra. Ana Karen y Lymbika usen esta información para coordinar mi atención.{" "}
                  <a href={doctor.legal.privacidadUrl} target="_blank" rel="noopener" className="underline">
                    Aviso de privacidad
                  </a>
                  .
                </span>
              </Label>
              <ErrorCampo id="error-acepta" mensaje={error("acepta")} />
            </div>
          </Section>

          <BottomBar>
            <BarButton
              title={`Confirmar ${dias[dia]?.largo} · ${horas[hora]}`}
              sub="Confirmación inmediata · pagas en consulta"
              onClick={confirmar}
            />
          </BottomBar>
          </>
        }
      />
    </Page>
  );
}
