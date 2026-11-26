"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { XIcon } from "lucide-react";
import { IMG, type Story } from "@/lib/data";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogTitle } from "./ui/dialog";

const FRAME_MS = 4500;

type Props = {
  stories: Story[];
  avatar: string | null;
  start: number;
  onClose: () => void;
  onCta: (caso: number) => void;
  onAsk: () => void;
};

/** Visor de historias estilo Instagram (pantalla completa). */
export default function StoryViewer({ stories, avatar, start, onClose, onCta, onAsk }: Props) {
  const [pos, setPos] = useState({ i: start, f: 0, n: 0 });
  const [videoPct, setVideoPct] = useState(0);
  const [muted, setMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  const s = stories[pos.i];
  const fr = s.frames[pos.f];

  const posRef = useRef(pos);
  posRef.current = pos;
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  const next = useCallback(() => {
    const { i, f } = posRef.current;
    if (f < stories[i].frames.length - 1) setPos({ i, f: f + 1, n: 0 });
    else if (i < stories.length - 1) setPos({ i: i + 1, f: 0, n: 0 });
    else closeRef.current();
  }, [stories]);

  const prev = () => {
    const { i, f } = posRef.current;
    if (f > 0) setPos({ i, f: f - 1, n: 0 });
    else if (i > 0) setPos({ i: i - 1, f: 0, n: 0 });
    else setPos({ i, f, n: posRef.current.n + 1 }); // reinicia el cuadro actual
  };

  // avance automático en cuadros de imagen/texto (el video avanza al terminar)
  useEffect(() => {
    setVideoPct(0);
    setMuted(true);
    if (fr.video) {
      videoRef.current?.play().catch(() => {});
      return;
    }
    const t = setTimeout(next, FRAME_MS);
    return () => clearTimeout(t);
  }, [pos, fr.video, next]);

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent fullscreen showCloseButton={false} aria-describedby={undefined} className="z-60 bg-[#0B1030] text-white">
        <DialogTitle className="sr-only">Historia: {s.t}</DialogTitle>
        <div className="relative mx-auto flex w-full max-w-[440px] flex-1 flex-col">
          {/* contenido */}
          <div className="relative flex-1 overflow-hidden">
            {fr.video ? (
              <>
                <video
                  ref={videoRef}
                  key={`${pos.i}-${pos.f}`}
                  src={fr.video}
                  poster={IMG.poster}
                  autoPlay
                  muted={muted}
                  playsInline
                  className="absolute inset-0 size-full object-cover"
                  onTimeUpdate={(e) => {
                    const v = e.currentTarget;
                    if (v.duration) setVideoPct((v.currentTime / v.duration) * 100);
                  }}
                  onEnded={next}
                />
                {muted && (
                  <Button
                    size="sm"
                    className="absolute right-3 bottom-3 z-4 bg-[rgba(11,16,48,.7)] text-white hover:bg-[rgba(11,16,48,.85)]"
                    onClick={(e) => {
                      e.stopPropagation();
                      setMuted(false);
                    }}
                  >
                    Activar sonido
                  </Button>
                )}
              </>
            ) : fr.img ? (
              <>
                <img src={fr.img} alt="" className="absolute inset-0 size-full object-cover" />
                <div className="absolute inset-x-0 bottom-0 bg-[rgba(11,16,48,.82)] px-4.5 pt-4.5 pb-5.5 text-lg leading-[1.4] font-bold">{fr.cap}</div>
              </>
            ) : (
              <div className="absolute inset-0 flex items-center bg-[#F3EDFB] p-9 text-[30px] leading-tight font-extrabold text-[#1E1B3A]">{fr.text}</div>
            )}
          </div>

          {/* progreso */}
          <div className="absolute inset-x-2.5 top-2.5 z-3 flex gap-1">
            {s.frames.map((_, k) => (
              <span key={`${pos.i}-${k}`} className="h-0.75 flex-1 overflow-hidden rounded-full bg-white/35">
                {k < pos.f ? (
                  <i className="block h-full w-full bg-white" />
                ) : k === pos.f ? (
                  fr.video ? (
                    <i className="block h-full bg-white" style={{ width: `${videoPct}%` }} />
                  ) : (
                    <i key={`${pos.i}-${pos.f}-${pos.n}`} className="block h-full w-0 animate-story bg-white" />
                  )
                ) : null}
              </span>
            ))}
          </div>

          {/* encabezado */}
          <div className="absolute top-5.5 right-2 left-3 z-3 flex items-center justify-between">
            <span className="flex items-center gap-2 rounded-full bg-[rgba(11,16,48,.55)] py-1 pr-2.5 pl-1">
              <Avatar className="size-7.5">
                <AvatarImage src={avatar ?? undefined} alt="" className="object-cover" />
                <AvatarFallback className="bg-secondary text-xs font-extrabold text-primary">AK</AvatarFallback>
              </Avatar>
              <b className="text-sm">Dra. Ana Karen</b>
            </span>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="rounded-full bg-[rgba(30,27,58,.55)] text-white hover:bg-[rgba(30,27,58,.75)]"
              aria-label="Cerrar historia"
            >
              <XIcon className="size-6" />
            </Button>
          </div>

          {/* zonas táctiles */}
          <button className={cn(tapZone, "left-0")} onClick={prev} aria-label="Anterior" />
          <button className={cn(tapZone, "right-0")} onClick={next} aria-label="Siguiente" />

          {/* acciones */}
          <div className="flex gap-2 bg-[#1E1B3A] px-4 pt-3.5 pb-4.5">
            <Button className="flex-1" onClick={() => onCta(s.caso)}>
              {s.cta}
            </Button>
            <Button variant="outline" onClick={onAsk} className="border-white/50 bg-transparent text-white hover:bg-white/10">
              Preguntar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

const tapZone = "absolute top-17.5 bottom-22 z-2 w-[35%] border-0 bg-transparent";
