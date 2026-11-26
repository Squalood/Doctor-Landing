"use client";

import { useState } from "react";
import { CheckIcon, XIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogTitle } from "./ui/dialog";

const LINEAS = ["90%", "70%", "85%", "60%", "90%", "75%", "80%", "65%"];
const CORNERS = [
  "left-[calc(50%-140px)] top-[calc(50%-170px)] border-r-0 border-b-0 rounded-tl-lg",
  "right-[calc(50%-140px)] top-[calc(50%-170px)] border-l-0 border-b-0 rounded-tr-lg",
  "left-[calc(50%-140px)] bottom-[calc(50%-170px)] border-r-0 border-t-0 rounded-bl-lg",
  "right-[calc(50%-140px)] bottom-[calc(50%-170px)] border-l-0 border-t-0 rounded-br-lg",
];

/** Simulación de escaneo de estudios (pantalla completa). */
export default function Camera({ onClose, onDone }: { onClose: () => void; onDone: (paginas: number) => void }) {
  const [n, setN] = useState(0);
  const [flash, setFlash] = useState(false);

  const shoot = () => {
    if (n >= 6) return;
    setN(n + 1);
    setFlash(true);
    setTimeout(() => setFlash(false), 180);
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent fullscreen showCloseButton={false} aria-describedby={undefined} className="bg-[#15171C] text-white">
        <div className="mx-auto flex w-full max-w-[440px] flex-1 flex-col">
          <div className="flex h-14.5 items-center justify-between px-2">
            <Button variant="ghost" size="icon" onClick={onClose} className="text-white hover:bg-white/10" aria-label="Cerrar cámara">
              <XIcon className="size-5.5" />
            </Button>
            <DialogTitle className="text-base font-bold">Escanear estudios</DialogTitle>
            <span className="w-11" />
          </div>

          <div className="relative flex-1 overflow-hidden bg-[#2A2D35]">
            {/* hoja simulada */}
            <div className="absolute top-1/2 left-1/2 -mt-37.5 -ml-28.75 flex h-75 w-57.5 -rotate-3 flex-col gap-2.25 bg-[#FAFAF7] p-5 shadow-[0_20px_40px_rgba(0,0,0,.45)]">
              <i className="block h-2.5 w-27.5 rounded-xs bg-[#8A8FA3]" />
              <i className="block h-1.5 w-40 rounded-xs bg-[#B5B9C6]" />
              <i className="my-1.5 block h-px bg-[#D6D8E0]" />
              {LINEAS.map((w, k) => (
                <i key={k} className="block h-1.5 rounded-xs bg-[#B5B9C6]" style={{ width: w }} />
              ))}
            </div>
            {CORNERS.map((c, k) => (
              <span key={k} className={cn("absolute size-8.5 border-4 border-white", c)} />
            ))}
            <span className="absolute top-4.5 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/60 px-3.5 py-2 text-sm font-extrabold whitespace-nowrap">
              <span className="size-2.5 animate-blink rounded-full bg-[#5BD38A]" />
              {n ? "Capturado · toma la siguiente o toca Listo" : "Encuadra la hoja y toca el botón"}
            </span>
            {n > 0 && (
              <div className="absolute right-3.5 bottom-3.5 left-3.5 flex items-center gap-2.5 rounded-2xl bg-white/95 px-3 py-2.5 text-navy">
                <CheckIcon className="size-4.5 text-[#146C3E]" strokeWidth={2.4} />
                <span className="flex flex-col leading-tight">
                  <b className="text-sm">Química sanguínea · 12 nov 2026</b>
                  <span className="text-xs font-semibold text-[#4B5068]">
                    Página {n}
                    {n > 1 ? " · se agrega al mismo estudio" : ""}
                  </span>
                </span>
              </div>
            )}
            <div className={cn("pointer-events-none absolute inset-0 bg-white transition-opacity duration-250", flash ? "opacity-85" : "opacity-0")} />
          </div>

          <div className="flex flex-col gap-3.5 p-4">
            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-2">
                {Array.from({ length: n }, (_, k) => (
                  <i key={k} className="block h-13 w-10 rounded-md border-2 border-white bg-[#FAFAF7]" />
                ))}
              </div>
              <span className="text-sm font-bold text-[#C7CAD3]">
                {n} {n === 1 ? "página" : "páginas"}
              </span>
              <button onClick={shoot} aria-label="Tomar foto" className="ml-auto size-18 rounded-full border-4 border-white p-1.25">
                <span className="block size-full rounded-full bg-white" />
              </button>
            </div>
            <Button className="w-full" disabled={!n} onClick={() => onDone(n)}>
              Listo · enviar al expediente
            </Button>
            <span className="text-center text-xs font-semibold text-[#C7CAD3]">Cifrado por Lymbika · solo lo ve el equipo de la doctora</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
