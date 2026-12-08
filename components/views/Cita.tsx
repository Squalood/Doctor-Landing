"use client";

import { useEffect, useState } from "react";
import { PlusIcon } from "lucide-react";
import { useApp } from "../AppProvider";
import { BarButton, BottomBar, Eyebrow, Iso, Page, Section, TopBar, Tracker, TwoColumns } from "../shared";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card, CardTitle } from "../ui/card";
import { Switch } from "../ui/switch";
import { hhmm } from "@/lib/data";
import { cn } from "@/lib/utils";

/** Código QR decorativo de 17×17 (mismo patrón que el prototipo). */
const QR_CELLS = (() => {
  const N = 17;
  const finder = (r: number, c: number) => {
    const B = [
      [0, 0],
      [0, 10],
      [10, 0],
    ];
    for (const [r0, c0] of B) {
      if (r >= r0 && r < r0 + 7 && c >= c0 && c < c0 + 7) {
        const rr = r - r0,
          cc = c - c0;
        return rr === 0 || rr === 6 || cc === 0 || cc === 6 || (rr >= 2 && rr <= 4 && cc >= 2 && cc <= 4) ? 1 : 0;
      }
    }
    return -1;
  };
  const cells: boolean[] = [];
  for (let r = 0; r < N; r++)
    for (let c = 0; c < N; c++) {
      const v = finder(r, c);
      cells.push(v >= 0 ? v === 1 : (r * 7 + c * 13 + r * c) % 5 < 2);
    }
  return cells;
})();

const ETAPAS = ["Agendada", "Confirmada", "Recordatorio", "Consulta"];

function LiveDemo() {
  const { toast, doctor } = useApp();
  const { consultorio } = doctor.landing;
  const [stage, setStage] = useState(0); // 0 botón · 1 en vivo · 2 llegó · 3 siguiente

  useEffect(() => {
    if (stage !== 2) return;
    const t = setTimeout(() => {
      setStage(3);
      toast("Eres la siguiente en pasar");
    }, 3500);
    return () => clearTimeout(t);
  }, [stage, toast]);

  if (stage === 0)
    return (
      <Button
        variant="outline"
        className="w-full border-dashed"
        onClick={() => {
          setStage(1);
          window.scrollTo(0, 0);
        }}
      >
        Ver cómo se vive el día de tu cita
      </Button>
    );

  const titulo = stage === 1 ? "La doctora va a tiempo" : stage === 2 ? "Llegada registrada" : "Eres la siguiente";
  const sub =
    stage === 1
      ? "Antes de ti hay 2 pacientes. Te sugerimos llegar a las 4:15 pm."
      : stage === 2
        ? "Avisamos a la doctora. Te llaman en unos 10 minutos; puedes esperar en la sala."
        : `Pasa al ${consultorio} cuando te llamen.`;
  const done = stage === 1 ? 1 : stage === 2 ? 2 : 3;
  const queue = ["1", "2"].slice(0, 3 - done);
  const turn = "flex size-8.5 items-center justify-center rounded-full border-2 text-xs font-extrabold";

  return (
    <Card variant="gradient" className="animate-pop">
      <div className="flex items-center justify-between">
        <Eyebrow>HOY · EN VIVO</Eyebrow>
        <Badge variant="pink">{consultorio}</Badge>
      </div>
      <div className="mt-2 text-2xl font-extrabold tracking-[-.3px]">{titulo}</div>
      <div className="mt-1 text-md font-semibold text-muted-foreground">{sub}</div>
      <div className="mt-3 flex items-center gap-2">
        {Array.from({ length: done }, (_, k) => (
          <span key={`d${k}`} className={cn(turn, "border-success-bg bg-success-bg text-success")}>
            ✓
          </span>
        ))}
        {queue.map((q) => (
          <span key={q} className={cn(turn, "border-border bg-card text-muted-foreground")}>
            {q}
          </span>
        ))}
        <span className={cn(turn, "border-primary bg-primary text-primary-foreground")}>Tú</span>
      </div>
      <Button className={cn("mt-3.5 w-full", stage > 1 && "opacity-75")} disabled={stage > 1} onClick={() => setStage(2)}>
        {stage === 1 ? "Ya llegué" : "Te avisamos cuando sea tu turno"}
      </Button>
    </Card>
  );
}

function PassField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <span>
      <small className="block text-[11px] font-bold text-muted-foreground">{label}</small>
      {children}
    </span>
  );
}

export default function Cita() {
  const { doctor, caso, dia, hora, form, paginas, citaNueva, setCitaNueva, cita, setCita, toast, go } = useApp();
  const { dias, horas } = doctor.agenda;

  // Simula la confirmación en vivo al llegar con una cita nueva
  useEffect(() => {
    if (!citaNueva && cita.feed.length) return;
    setCitaNueva(false);
    setCita(() => ({
      estado: "Confirmada",
      n: 2,
      feed: [{ t: hhmm(), text: `Cita confirmada al instante en la agenda de la doctora${paginas ? ", con tus estudios" : ""}` }],
    }));
    const a = setTimeout(() => setCita((c) => ({ ...c, feed: [...c.feed, { t: hhmm(), text: "Te enviamos tu pase por WhatsApp" }] })), 700);
    const b = setTimeout(
      () => setCita((c) => ({ ...c, n: 3, feed: [...c.feed, { t: "Auto", text: "Recordatorios programados: un día antes y 2 horas antes" }] })),
      1400
    );
    toast("Tu cita quedó confirmada");
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, []); // solo al entrar a la vista

  const horaTxt = horas[hora] ?? horas[0];

  return (
    <Page>
      <TopBar title="Tu cita" home />
      <TwoColumns
        left={
          <>
          <Section>
            <LiveDemo />
          </Section>

          {/* ---------- estado ---------- */}
          <Section>
            <Card>
              <div className="flex items-center justify-between">
                <b className="text-xl">{cita.estado}</b>
                <Badge variant="success" className="text-xs">
                  En vivo
                </Badge>
              </div>
              <Tracker total={ETAPAS.length} done={cita.n} />
              <div className="mt-1.5 flex justify-between text-xs font-bold text-muted-foreground">
                {ETAPAS.map((e) => (
                  <span key={e}>{e}</span>
                ))}
              </div>
              <div>
                {cita.feed.map((f, i) => (
                  <div key={i} className="mt-2 flex animate-pop gap-2.5 text-md leading-[1.4]">
                    <b className="w-17.5 shrink-0 text-muted-foreground">{f.t}</b>
                    <span>{f.text}</span>
                  </div>
                ))}
              </div>
            </Card>
          </Section>

          {/* ---------- pase ---------- */}
          <Section>
            <Card padding="none" className="overflow-hidden shadow-float">
              <div className="bg-linear-135 from-secondary to-pink-tint px-4.5 pt-4.5 pb-3.5">
                <div className="flex items-center justify-between">
                  <Eyebrow>PASE DE CITA</Eyebrow>
                  <span className="flex items-center gap-1.5 text-xs font-extrabold">
                    <Iso className="size-5" />
                    Lymbika
                  </span>
                </div>
                <div className="mt-1.5 text-base font-extrabold">{doctor.nombre}</div>
                <div className="text-xs font-bold text-muted-foreground">Nefrología · {(doctor.casos[caso] ?? doctor.casos[0]).oferta.toLowerCase()}</div>
                <div className="mt-3.5 grid grid-cols-2 gap-3">
                  <PassField label="FECHA">
                    <b className="text-lg">{dias[dia]?.pase}</b>
                  </PassField>
                  <PassField label="HORA">
                    <b className="text-lg">{horaTxt.toUpperCase()}</b>
                  </PassField>
                  <PassField label="LUGAR">
                    <b className="block text-md">{doctor.landing.consultorio}</b>
                    <small className="font-semibold text-muted-foreground">{doctor.landing.hospital}</small>
                  </PassField>
                  <PassField label="PACIENTE">
                    <b className="text-md">{form.nombre.trim() || "Tu nombre"}</b>
                  </PassField>
                </div>
              </div>
              <div className="mx-4.5 border-t-2 border-dashed" />
              <div className="flex items-center gap-3.5 px-4.5 pt-3.5 pb-4.5">
                <div className="grid size-26 shrink-0 grid-cols-17 rounded-xl border bg-white p-2" role="img" aria-label="Código para registrar tu llegada">
                  {QR_CELLS.map((on, k) => (
                    <i key={k} className={on ? "bg-[#1E1B3A]" : "bg-white"} />
                  ))}
                </div>
                <span className="text-sm leading-[1.45] font-semibold text-muted-foreground">
                  Muéstralo al llegar. El equipo registra tu llegada y avisa a la doctora.
                </span>
              </div>
            </Card>
          </Section>

          </>
        }
        right={
          <>
          {/* ---------- recordatorio ---------- */}
          <Section>
            <Card>
              <CardTitle>Así te llega el recordatorio</CardTitle>
              <div className="mt-2.5 rounded-2xl bg-success-bg p-3 text-md leading-[1.45] font-semibold">
                Mañana a las {horaTxt} tienes cita con la Dra. Ana Karen en el {doctor.landing.consultorio}.
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <Button size="sm" className="bg-card text-success hover:bg-card/80" onClick={() => toast("Asistencia confirmada · la doctora lo ve en su agenda")}>
                    Confirmo
                  </Button>
                  <Button size="sm" className="bg-card text-success hover:bg-card/80" onClick={() => go("horario")}>
                    Cambiar horario
                  </Button>
                </div>
              </div>
              <div className="mt-2 text-xs font-semibold text-muted-foreground">Si cancela, el horario se ofrece solo a quien está en lista de espera.</div>
            </Card>
          </Section>

          <Section className="flex gap-2">
            <Button variant="outline" size="sm" className="flex-1" onClick={() => go("horario")}>
              Cambiar horario
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={() => {
                toast("Cita cancelada · el horario se ofreció a la lista de espera");
                setTimeout(() => go("inicio"), 1200);
              }}
            >
              Cancelar cita
            </Button>
          </Section>
          <Section className="flex gap-2">
            <Button variant="secondary" size="sm" className="flex-1" onClick={() => toast("En la versión final se agrega a tu Wallet.")}>
              Agregar a Wallet
            </Button>
            <Button variant="outline" size="sm" className="flex-1" onClick={() => toast("En la versión final se agrega a tu calendario.")}>
              Agregar a calendario
            </Button>
          </Section>

          <Section>
            <Card>
              <CardTitle>Cómo llegar</CardTitle>
              <div className="mt-2.5 grid grid-cols-3 gap-2">
                {[
                  ["Maps", doctor.landing.mapas.maps],
                  ["Waze", doctor.landing.mapas.waze],
                  ["Uber", doctor.landing.mapas.uber],
                ].map(([t, href]) => (
                  <Button key={t} asChild variant="outline" size="sm">
                    <a target="_blank" rel="noopener" href={href}>
                      {t}
                    </a>
                  </Button>
                ))}
              </div>
              <div className="mt-2 text-sm font-semibold text-muted-foreground">Av. Paseo de la Victoria 4370 · estacionamiento y elevador</div>
            </Card>
          </Section>

          <Section>
            <Card className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                <PlusIcon className="size-5" strokeWidth={2.6} />
              </span>
              <span className="flex flex-1 flex-col leading-tight">
                <b>Compartir con un familiar</b>
                <span className="text-sm font-semibold text-muted-foreground">Recibe los mismos avisos por WhatsApp</span>
              </span>
              <Switch defaultChecked aria-label="Compartir seguimiento" />
            </Card>
          </Section>

          <BottomBar>
            <BarButton title="Ir a Mi Atención" sub="tu siguiente paso y tus avisos" onClick={() => go("mi-atencion")} />
          </BottomBar>
          </>
        }
      />
    </Page>
  );
}
