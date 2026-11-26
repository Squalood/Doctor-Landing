"use client";

import { useEffect, useState } from "react";
import { MicIcon } from "lucide-react";
import { useApp } from "../AppProvider";
import { Iso, KeyValue, Page, Section, TopBar, TwoColumns } from "../shared";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { ToggleGroup, ToggleGroupItem } from "../ui/toggle-group";
import { METRIC_INFO, inMeta, secs, type MetricKey } from "@/lib/data";
import { cn } from "@/lib/utils";

const KEYS: MetricKey[] = ["pre", "peso", "glu"];
const NUEVO = { pre: 138, dia: 88, peso: 71.4, glu: 142 }; // lo que "entendió" el audio simulado

function Chart({ k, v }: { k: MetricKey; v: number[] }) {
  const info = METRIC_INFO[k];
  const W = 340,
    H = 150,
    p = 14;
  let lo = Math.min(...v, info.meta[0] > 0 ? info.meta[0] : Math.min(...v));
  let hi = Math.max(...v, info.meta[1]);
  const pad = (hi - lo) * 0.15 || 1;
  lo -= pad;
  hi += pad;
  const y = (val: number) => H - p - ((val - lo) / (hi - lo)) * (H - 2 * p);
  const x = (i: number) => p + (i * (W - 2 * p)) / (v.length - 1);
  const bandTop = y(Math.min(info.meta[1], hi));
  const bandBot = y(Math.max(info.meta[0], lo));
  const pts = v.map((val, i) => `${x(i).toFixed(1)},${y(val).toFixed(1)}`).join(" ");

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`${info.t} de los últimos días`}>
      <rect x="0" y={bandTop.toFixed(1)} width={W} height={(bandBot - bandTop).toFixed(1)} rx="8" fill="var(--success-bg)" />
      <polyline points={pts} fill="none" stroke="var(--primary)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      {v.map((val, i) => (
        <circle
          key={i}
          cx={x(i).toFixed(1)}
          cy={y(val).toFixed(1)}
          r={i === v.length - 1 ? 6 : 4}
          fill={inMeta(k, val) ? "var(--primary)" : "var(--pink)"}
          stroke="var(--card)"
          strokeWidth="2"
        />
      ))}
    </svg>
  );
}

export default function MiControl() {
  const { control, setControl, toast } = useApp();
  const [rec, setRec] = useState<{ t0: number } | null>(null);
  const [recSecs, setRecSecs] = useState(0);
  const [parsed, setParsed] = useState(false);

  useEffect(() => {
    if (!rec) return;
    const iv = setInterval(() => setRecSecs(Math.floor((Date.now() - rec.t0) / 1000)), 250);
    return () => clearInterval(iv);
  }, [rec]);

  const fmt = (k: MetricKey, val: number, i: number) => (k === "pre" ? `${val}/${control.dia[i]}` : k === "peso" ? val.toFixed(1) : String(val));

  const bigmic = () => {
    if (!rec) {
      setParsed(false);
      setRecSecs(0);
      setRec({ t0: Date.now() });
      return;
    }
    setRec(null);
    setParsed(true);
  };

  const guardar = () => {
    const fuera: string[] = [];
    if (!inMeta("pre", NUEVO.pre)) fuera.push("presión");
    if (!inMeta("glu", NUEVO.glu)) fuera.push("azúcar");
    setControl((c) => ({
      ...c,
      v: {
        pre: [...c.v.pre.slice(1), NUEVO.pre],
        peso: [...c.v.peso.slice(1), NUEVO.peso],
        glu: [...c.v.glu.slice(1), NUEVO.glu],
      },
      dia: [...c.dia.slice(1), NUEVO.dia],
      streak: c.streak + 1,
      alerta: fuera,
    }));
    setParsed(false);
    toast("Guardado · la doctora lo verá en tu resumen");
    window.scrollTo(0, 0);
  };

  const sel = METRIC_INFO[control.sel];
  const selV = control.v[control.sel];

  return (
    <Page>
      <TopBar>
        <span className="flex flex-col leading-tight">
          <span className="text-lg font-extrabold">Tú llevas el control</span>
          <span className="text-xs font-bold text-muted-foreground">Metas de la Dra. Ana Karen para ti</span>
        </span>
      </TopBar>

      <TwoColumns
        left={
          <>
          {/* ---------- métricas ---------- */}
          <Section>
            <ToggleGroup
              type="single"
              className="grid grid-cols-3 gap-2"
              value={control.sel}
              onValueChange={(v) => v && setControl((c) => ({ ...c, sel: v as MetricKey }))}
              aria-label="Métrica"
            >
              {KEYS.map((k) => {
                const info = METRIC_INFO[k];
                const v = control.v[k];
                const n = v.length - 1;
                const ok = inMeta(k, v[n]);
                return (
                  <ToggleGroupItem
                    key={k}
                    value={k}
                    className="flex-col items-start justify-start gap-0.5 rounded-2xl border bg-card p-3 text-left text-foreground hover:bg-card data-[state=on]:border-2 data-[state=on]:border-primary data-[state=on]:bg-secondary"
                  >
                    <small className="text-xs font-extrabold text-muted-foreground">{info.t.toUpperCase()}</small>
                    <b className={cn("text-2xl tracking-[-.4px]", !ok && "text-pink")}>{fmt(k, v[n], n)}</b>
                    <span className="text-xs font-bold text-muted-foreground">
                      {info.u}
                      {ok ? " · en meta" : " · fuera de meta"}
                    </span>
                  </ToggleGroupItem>
                );
              })}
            </ToggleGroup>
            <div className="mt-2 text-xs font-bold text-muted-foreground">Cada meta la define la doctora en tu plan por escrito.</div>
          </Section>

          {control.alerta && (
            <Section>
              <div className="flex animate-pop items-start gap-2.5 rounded-2xl bg-pink-tint p-3.5 leading-[1.45] font-semibold">
                {control.alerta.length ? (
                  <>
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-pink font-extrabold text-white">!</span>
                    <span>
                      <b className="text-pink">
                        Tu {control.alerta.join(" y tu ")} {control.alerta.length > 1 ? "salieron" : "salió"} arriba de la meta de la doctora.
                      </b>{" "}
                      Ya avisamos al equipo: una persona te escribe hoy por WhatsApp para ver cómo estás.
                    </span>
                  </>
                ) : (
                  <span>Todo en meta. Sigue así.</span>
                )}
              </div>
            </Section>
          )}

          {/* ---------- gráfica ---------- */}
          <Section>
            <Card>
              <div className="flex items-baseline justify-between">
                <b className="text-base">
                  {sel.t} · últimos {selV.length} días
                </b>
                <span className="text-xs font-bold text-muted-foreground">{sel.metaTxt}</span>
              </div>
              <div className="mt-2.5">
                <Chart k={control.sel} v={selV} />
              </div>
              <div className="mt-1.5 flex gap-3.5 text-xs font-bold text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <i className="block h-2.5 w-3.5 rounded-xs bg-success-bg" />
                  Meta de tu doctora
                </span>
                <span className="flex items-center gap-1.5">
                  <i className="block size-2.5 rounded-full bg-pink" />
                  Fuera de meta
                </span>
              </div>
            </Card>
          </Section>

          </>
        }
        right={
          <>
          {parsed && (
            <Section>
              <Card className="animate-pop">
                <div className="text-xs font-extrabold text-muted-foreground">Esto entendí · revísalo</div>
                <KeyValue k="Presión">
                  {NUEVO.pre}/{NUEVO.dia} mmHg
                </KeyValue>
                <KeyValue k="Peso">{NUEVO.peso} kg</KeyValue>
                <KeyValue k="Azúcar">{NUEVO.glu} mg/dL</KeyValue>
                <div className="mt-2.5 flex gap-2">
                  <Button size="sm" className="flex-1" onClick={guardar}>
                    Guardar
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => toast("Dilo otra vez o escríbelo en Mensajes.")}>
                    Corregir
                  </Button>
                </div>
              </Card>
            </Section>
          )}

          {/* ---------- micrófono ---------- */}
          <Section>
            <Button variant={rec ? "destructive" : "default"} className="min-h-19 w-full gap-3 rounded-3xl text-lg" onClick={bigmic}>
              <MicIcon className="size-7" strokeWidth={2.2} />
              <span>{rec ? `Escuchando… ${secs(recSecs)} · toca para terminar` : "Dime tus datos de hoy"}</span>
            </Button>
            <div className="mt-2 text-center text-sm font-semibold text-muted-foreground">Ejemplo: “Presión 128 sobre 82, peso 71 kilos, azúcar 120”.</div>
          </Section>

          <Section>
            <Card>
              <div className="flex items-baseline justify-between">
                <b className="text-base">Tu constancia</b>
                <b className="text-pink">{control.streak} días seguidos</b>
              </div>
              <div className="mt-2.5 flex gap-1">
                {Array.from({ length: 14 }, (_, i) => (
                  <i key={i} className={cn("block h-2 flex-1 rounded-full", i < Math.min(control.streak, 14) ? "bg-pink" : "bg-border")} />
                ))}
              </div>
              <div className="mt-2.5 text-sm leading-[1.45] font-semibold text-muted-foreground">
                Te recordamos por WhatsApp cada mañana. La doctora recibe el resumen de estas dos semanas antes de tu cita del 8 de diciembre.
              </div>
            </Card>
          </Section>

          <Section>
            <Card variant="tint" className="flex items-start gap-3">
              <Iso className="size-6 shrink-0" />
              <span className="text-sm leading-[1.45] font-semibold">
                Si un dato sale de la meta, una persona del equipo te escribe el mismo día. Esto no sustituye tu consulta; si te sientes mal, llama al 911.
              </span>
            </Card>
          </Section>
          </>
        }
      />
    </Page>
  );
}
