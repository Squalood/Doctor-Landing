"use client";

import { useEffect, useRef, useState } from "react";
import { CameraIcon, MicIcon, PhoneIcon, PlayIcon } from "lucide-react";
import { useApp, type ChatAct, type ChatBtn, type Msg } from "../AppProvider";
import { DoctorAvatar, KeyValue, Page, TopBar } from "../shared";
import { Button } from "../ui/button";
import { CASOS, secs } from "@/lib/data";
import { cn } from "@/lib/utils";

const WAVE = [8, 14, 20, 12, 24, 18, 10, 22, 26, 16, 12, 20, 28, 18, 10, 14, 22, 16, 8, 12, 18, 24];
const QUICK = [
  ["precio", "¿Cuánto cuesta?"],
  ["donde", "¿Dónde es?"],
  ["urgente", "Es urgente"],
  ["agendar", "Quiero agendar"],
] as const;

/* estilos base de las burbujas del chat */
const bubble = "max-w-[84%] animate-pop rounded-[18px] px-3.5 py-2.75 text-base leading-[1.45] font-medium";
const fromTeam = cn(bubble, "self-start rounded-bl-sm border bg-card");
const fromMe = cn(bubble, "self-end rounded-br-sm bg-primary font-semibold text-primary-foreground");
const meta = "mt-1.5 text-xs font-bold text-muted-foreground";

function Actions({ list, onAct }: { list: ChatBtn[]; onAct: (a: ChatAct) => void }) {
  return (
    <div className="mt-2.5 flex flex-wrap gap-2">
      {list.map((b) => (
        <Button key={b.t} size="sm" variant={b.ghost ? "outline" : "secondary"} onClick={() => onAct(b.act)}>
          {b.t}
        </Button>
      ))}
    </div>
  );
}

export default function Mensajes() {
  const { doctor, msgs, initChat, me, team, add, patch, go, openCam, caso, para, paginas } = useApp();
  const [text, setText] = useState("");
  const [rec, setRec] = useState<{ t0: number } | null>(null);
  const [recSecs, setRecSecs] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => initChat(), [initChat]);

  // baja al último mensaje
  useEffect(() => {
    const t = setTimeout(() => window.scrollTo(0, document.body.scrollHeight), 30);
    return () => clearTimeout(t);
  }, [msgs.length]);

  // cronómetro de grabación
  useEffect(() => {
    if (!rec) return;
    const iv = setInterval(() => setRecSecs(Math.floor((Date.now() - rec.t0) / 1000)), 250);
    return () => clearInterval(iv);
  }, [rec]);

  const act = (a: ChatAct, msgId?: number) => {
    if (a === "ok" && msgId) {
      patch(msgId, { resolved: "Confirmado" });
      team(
        "Gracias por el audio. Por lo que nos cuentas, conviene que la doctora te valore. ¿Nos mandas foto de tus estudios? Así llegan listos a tu cita.",
        [
          { t: "Escanear estudios", act: "scan" },
          { t: "Agendar valoración", act: "agendar", ghost: true },
        ],
        1600
      );
    } else if (a === "fix" && msgId) {
      patch(msgId, { resolved: "Escríbenos qué corregir" });
      inputRef.current?.focus();
    } else if (a === "scan") openCam("mensajes");
    else if (a === "agendar") go("horario");
  };

  const sendText = () => {
    const v = text.trim();
    if (!v) return;
    setText("");
    me(v);
    team("Gracias por escribirnos. ¿Nos mandas foto de tus estudios o prefieres agendar directo con la doctora?", [
      { t: "Escanear estudios", act: "scan" },
      { t: "Agendar", act: "agendar", ghost: true },
    ]);
  };

  const mic = () => {
    if (text.trim()) return sendText();
    if (!rec) {
      setRecSecs(0);
      setRec({ t0: Date.now() });
      return;
    }
    const s = Math.max(4, Math.floor((Date.now() - rec.t0) / 1000));
    setRec(null);
    add({ kind: "audio", secs: s });
    const c = CASOS[caso];
    setTimeout(
      () =>
        add({
          kind: "auto",
          para: para === "fam" ? "Un familiar" : "Ti",
          motivo: c.motivo,
          estudios: paginas ? "Sí, ya enviados" : "Por enviar",
        }),
      900
    );
  };

  const quick = (q: (typeof QUICK)[number][0]) => {
    if (q === "precio") {
      me("¿Cuánto cuesta?");
      team(
        `La consulta de primera vez es de ${doctor.precioTxt}, dura 30 minutos y sales con tu plan por escrito. Si necesitas un procedimiento, te damos un solo precio total.`,
        [{ t: "Agendar valoración", act: "agendar" }]
      );
    } else if (q === "donde") {
      me("¿Dónde es?");
      team("En el Consultorio 631 del Hospital Star Médica, Av. Paseo de la Victoria 4370. Hay estacionamiento y elevador.", [{ t: "Agendar", act: "agendar" }]);
    } else if (q === "urgente") {
      me("Es urgente");
      add({ kind: "urgent" });
      team("Estamos al pendiente. Si no es una urgencia, cuéntanos qué pasa y te ayudamos a agendar hoy mismo.", null, 1600);
    } else {
      me("Quiero agendar");
      team("Con gusto. Elige el día y la hora que te acomoden y queda confirmada al instante.", [{ t: "Elegir horario", act: "agendar" }]);
    }
  };

  return (
    <Page flush>
      <TopBar>
        <DoctorAvatar className="size-10.5" />
        <span className="flex flex-1 flex-col leading-tight">
          <b className="text-base">Equipo de la Dra. Ana Karen</b>
          <span className="text-xs font-bold text-success">Médicos y asistentes de salud</span>
        </span>
        <Button asChild variant="ghost" size="icon">
          <a href={doctor.tel} aria-label="Llamar al equipo">
            <PhoneIcon className="size-5.5" />
          </a>
        </Button>
      </TopBar>

      <div className="flex min-h-[calc(100vh-230px)] flex-col gap-2.5 p-3 lg:mx-auto lg:max-w-3xl lg:px-8 lg:pt-6">
        {msgs.map((m) => (
          <Bubble key={m.id} m={m} onAct={act} />
        ))}
      </div>

      {/* ---------- redactor ---------- */}
      <div className="sticky bottom-0 z-15 flex flex-col gap-2 border-t bg-background px-2.5 pt-2 pb-[calc(12px+env(safe-area-inset-bottom,0px))] lg:px-[max(2rem,calc((100%-48rem)/2+2rem))] lg:pb-4">
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {QUICK.map(([q, t]) => (
            <Button key={q} variant="outline" size="sm" className="min-h-10.5 shrink-0 rounded-full text-sm" onClick={() => quick(q)}>
              {t}
            </Button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {rec ? (
            <div className="flex min-h-13 flex-1 items-center gap-2.5 rounded-full bg-danger-bg px-4 font-extrabold text-danger-ink">
              <span className="size-2.5 animate-blink rounded-full bg-destructive" />
              <span>Grabando {secs(recSecs)}</span>
              <span className="ml-auto text-xs text-muted-foreground">toca para enviar</span>
            </div>
          ) : (
            <label className="flex min-h-13 flex-1 items-center gap-1 rounded-full border bg-card pr-1.5 pl-4">
              <span className="sr-only">Mensaje</span>
              <input
                ref={inputRef}
                className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
                placeholder="Escribe o manda un audio"
                enterKeyHint="send"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    sendText();
                  }
                }}
              />
              <Button variant="ghost" size="icon" onClick={() => openCam("mensajes")} aria-label="Escanear estudios">
                <CameraIcon className="size-5.5" />
              </Button>
            </label>
          )}
          <Button
            size="square"
            variant={rec ? "destructive" : "default"}
            className="rounded-full"
            onClick={mic}
            aria-label={rec ? "Enviar audio" : "Grabar audio"}
          >
            <MicIcon className="size-6" strokeWidth={2.2} />
          </Button>
        </div>
      </div>
    </Page>
  );
}

function Bubble({ m, onAct }: { m: Msg; onAct: (a: ChatAct, id?: number) => void }) {
  switch (m.kind) {
    case "sys":
      return (
        <div className="max-w-[94%] self-center rounded-xl border bg-card px-3 py-2 text-center text-xs font-bold text-muted-foreground">{m.text}</div>
      );
    case "typing":
      return (
        <div className="flex gap-1 self-start rounded-[18px] border bg-card px-4 py-3">
          {[0, 1, 2].map((k) => (
            <i key={k} className="block size-1.75 animate-blink rounded-full bg-muted-foreground" style={{ animationDelay: `${k * 0.2}s` }} />
          ))}
        </div>
      );
    case "team":
      return (
        <div className={fromTeam}>
          <div className="mb-0.75 text-xs font-extrabold text-pink">Asistente de salud · equipo Lymbika</div>
          {m.text}
          {m.buttons && <Actions list={m.buttons} onAct={(a) => onAct(a)} />}
          <div className={meta}>
            {m.time}
            {m.quick ? " · respondió en minutos" : ""}
          </div>
        </div>
      );
    case "me":
      return (
        <div className={fromMe}>
          {m.text}
          <div className={cn(meta, "text-primary-foreground/80")}>{m.time} ✓✓</div>
        </div>
      );
    case "audio":
      return (
        <div className={cn(fromMe, "flex min-w-60 items-center gap-2.5")}>
          <span className="flex size-8.5 shrink-0 items-center justify-center rounded-full bg-white text-navy">
            <PlayIcon className="size-3.5" fill="currentColor" />
          </span>
          <span className="flex h-7 flex-1 items-center gap-0.5">
            {WAVE.map((h, k) => (
              <i key={k} className="block w-0.75 rounded-full bg-current opacity-90" style={{ height: h }} />
            ))}
          </span>
          <span className="text-xs font-bold">{secs(m.secs)}</span>
        </div>
      );
    case "auto":
      return (
        <div className={cn(bubble, "max-w-[92%] self-start border-[1.5px] border-dashed bg-card")}>
          <div className="text-xs font-extrabold text-muted-foreground">Resumen automático de tu audio · revísalo</div>
          <KeyValue k="Para">{m.para}</KeyValue>
          <KeyValue k="Motivo">{m.motivo}</KeyValue>
          <KeyValue k="Estudios">{m.estudios}</KeyValue>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {m.resolved ? (
              <span className="text-sm font-bold text-muted-foreground">{m.resolved}</span>
            ) : (
              <>
                <Button size="sm" onClick={() => onAct("ok", m.id)}>
                  Es correcto
                </Button>
                <Button size="sm" variant="outline" onClick={() => onAct("fix", m.id)}>
                  Corregir
                </Button>
              </>
            )}
          </div>
        </div>
      );
    case "urgent":
      return (
        <div className={cn(bubble, "max-w-full self-stretch bg-danger-bg font-bold text-danger-ink")}>
          Si hay falta de aire, no orina en 24 horas, confusión o dolor de pecho, no esperes: llama al 911 o acude a urgencias.
          <div className="mt-2.5">
            <Button asChild size="sm" variant="destructive">
              <a href="tel:911">Llamar al 911</a>
            </Button>
          </div>
        </div>
      );
    case "doc":
      return (
        <div className={cn(fromMe, "flex items-center gap-2.5")}>
          <span className="block h-11 w-9 shrink-0 rounded-md bg-white" />
          <span>
            Química sanguínea
            <br />
            <small className="font-bold text-primary-foreground/80">
              {m.pages} {m.pages === 1 ? "página" : "páginas"} · cifrado
            </small>
          </span>
        </div>
      );
  }
}
