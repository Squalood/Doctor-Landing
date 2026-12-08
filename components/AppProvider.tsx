"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { CONTROL_INICIAL, buildStories, hhmm, pathFor, type Destino, type MetricKey, type Story } from "@/lib/data";
import type { Doctor } from "@/lib/doctor";
import { toast as sonner } from "sonner";
import { Toaster } from "./ui/sonner";
import Camera from "./Camera";
import StoryViewer from "./StoryViewer";

/* ---------- tipos ---------- */
export type ChatAct = "scan" | "agendar" | "ok" | "fix";
export type ChatBtn = { t: string; act: ChatAct; ghost?: boolean };
export type Msg =
  | { id: number; kind: "sys"; text: string }
  | { id: number; kind: "typing" }
  | { id: number; kind: "team"; text: string; time: string; quick: boolean; buttons?: ChatBtn[] }
  | { id: number; kind: "me"; text: string; time: string }
  | { id: number; kind: "audio"; secs: number }
  | { id: number; kind: "auto"; para: string; motivo: string; estudios: string; resolved?: string }
  | { id: number; kind: "urgent" }
  | { id: number; kind: "doc"; pages: number };

type NewMsg = Msg extends infer M ? (M extends Msg ? Omit<M, "id"> : never) : never;

export type CamReturn = "horario" | "mensajes" | "mi-atencion";

export type CitaState = { estado: string; n: number; feed: { t: string; text: string }[] };

export type ControlState = {
  sel: MetricKey;
  streak: number;
  v: Record<MetricKey, number[]>;
  dia: number[];
  alerta: string[] | null; // métricas fuera de meta del último registro
};

type Ctx = {
  // datos de la doctora (API de Lymbika)
  doctor: Doctor;
  stories: Story[];
  // navegación
  go: (d: Destino) => void;
  back: () => void;
  toast: (t: string) => void;
  openCam: (ret: CamReturn) => void;
  openStory: (i: number) => void;
  // caso y preferencias
  caso: number;
  setCaso: (i: number) => void;
  volvio: boolean;
  big: boolean;
  toggleBig: () => void;
  // agenda
  dia: number;
  hora: number;
  setDia: (i: number) => void;
  setHora: (i: number) => void;
  para: "mi" | "fam";
  setPara: (p: "mi" | "fam") => void;
  form: { nombre: string; tel: string; motivo: string; acepta: boolean };
  setForm: (f: Partial<Ctx["form"]>) => void;
  paginas: number;
  citaNueva: boolean;
  setCitaNueva: (b: boolean) => void;
  cita: CitaState;
  setCita: (f: (c: CitaState) => CitaState) => void;
  // chat
  msgs: Msg[];
  initChat: () => void;
  add: (m: NewMsg) => number;
  patch: (id: number, p: Partial<Msg>) => void;
  me: (text: string) => void;
  team: (text: string, buttons?: ChatBtn[] | null, delay?: number) => void;
  // mi atención / mi control
  perfil: number;
  setPerfil: (i: number) => void;
  avisos: boolean[];
  toggleAviso: (i: number) => void;
  control: ControlState;
  setControl: (f: (c: ControlState) => ControlState) => void;
};

const AppCtx = createContext<Ctx | null>(null);

export function useApp() {
  const c = useContext(AppCtx);
  if (!c) throw new Error("useApp debe usarse dentro de <AppProvider>");
  return c;
}

export default function AppProvider({ children, doctor }: { children: ReactNode; doctor: Doctor }) {
  const stories = useMemo(() => buildStories(doctor), [doctor]);
  const router = useRouter();
  const pathname = usePathname();
  const pathRef = useRef(pathname);
  pathRef.current = pathname;

  /* ---------- toast ---------- */
  const toast = useCallback((t: string) => {
    sonner.dismiss();
    sonner(t);
  }, []);

  /* ---------- caso y preferencias (persisten en localStorage) ---------- */
  const [caso, setCaso] = useState(0);
  const [volvio, setVolvio] = useState(false);
  const [big, setBig] = useState(false);
  const hydrated = useRef(false);

  useEffect(() => {
    try {
      if (localStorage.getItem("lymbika-big")) setBig(true);
      const sc = localStorage.getItem("lymbika-caso");
      if (sc !== null && sc !== "" && +sc > 0 && +sc < doctor.casos.length) {
        setCaso(+sc);
        setVolvio(true);
      }
    } catch {}
    hydrated.current = true;
  }, []);

  useEffect(() => {
    if (!hydrated.current) return;
    try {
      localStorage.setItem("lymbika-caso", String(caso));
    } catch {}
  }, [caso]);

  useEffect(() => {
    document.documentElement.classList.toggle("big", big);
    if (!hydrated.current) return;
    try {
      localStorage.setItem("lymbika-big", big ? "1" : "");
    } catch {}
  }, [big]);

  const toggleBig = useCallback(() => setBig((b) => !b), []);

  /* ---------- agenda ---------- */
  const [dia, setDia] = useState(0);
  const [hora, setHora] = useState(Math.min(4, doctor.agenda.horas.length - 1));
  const [para, setPara] = useState<"mi" | "fam">("mi");
  const [form, setFormState] = useState({ nombre: "", tel: "", motivo: "", acepta: false });
  const setForm = useCallback((f: Partial<typeof form>) => setFormState((s) => ({ ...s, ...f })), []);
  const [paginas, setPaginas] = useState(0);
  const [citaNueva, setCitaNueva] = useState(false);
  const [cita, setCita] = useState<CitaState>({ estado: "Solicitud enviada", n: 1, feed: [] });

  /* ---------- chat ---------- */
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const nextId = useRef(1);
  const chatInit = useRef(false);

  const add = useCallback((m: NewMsg) => {
    const id = nextId.current++;
    setMsgs((l) => [...l, { ...m, id } as Msg]);
    return id;
  }, []);
  const patch = useCallback((id: number, p: Partial<Msg>) => {
    setMsgs((l) => l.map((m) => (m.id === id ? ({ ...m, ...p } as Msg) : m)));
  }, []);
  const me = useCallback((text: string) => add({ kind: "me", text, time: hhmm() }), [add]);
  const team = useCallback(
    (text: string, buttons?: ChatBtn[] | null, delay = 1400) => {
      const tid = add({ kind: "typing" });
      setTimeout(() => {
        setMsgs((l) => [
          ...l.filter((m) => m.id !== tid),
          { id: nextId.current++, kind: "team", text, time: hhmm(), quick: true, buttons: buttons ?? undefined },
        ]);
      }, delay);
    },
    [add]
  );
  const initChat = useCallback(() => {
    if (chatInit.current) return;
    chatInit.current = true;
    add({ kind: "sys", text: "Te atiende una persona del equipo médico. Lymbika ordena tu información para que no la repitas." });
    add({
      kind: "team",
      quick: false,
      time: hhmm(),
      text: "Hola, somos el equipo de la Dra. Ana Karen. Cuéntanos qué pasa: escribe, o toca el micrófono y mándanos un audio.",
    });
  }, [add]);

  /* ---------- mi atención / mi control ---------- */
  const [perfil, setPerfil] = useState(0);
  const [avisos, setAvisos] = useState([true, true, true]);
  const toggleAviso = useCallback((i: number) => setAvisos((a) => a.map((v, k) => (k === i ? !v : v))), []);
  const [control, setControl] = useState<ControlState>({
    ...CONTROL_INICIAL,
    v: { ...CONTROL_INICIAL.v },
    dia: [...CONTROL_INICIAL.dia],
    alerta: null,
  });

  /* ---------- overlays ---------- */
  const [cam, setCam] = useState<CamReturn | null>(null);
  const [story, setStory] = useState<number | null>(null);
  const openCam = useCallback((ret: CamReturn) => setCam(ret), []);
  const openStory = useCallback((i: number) => setStory(i), []);

  /* ---------- navegación ---------- */
  const go = useCallback(
    (d: Destino) => {
      if (d === "scan") return openCam("horario");
      router.push(pathFor(d));
    },
    [router, openCam]
  );
  const back = useCallback(() => {
    const before = pathRef.current;
    if (window.history.length > 1) {
      router.back();
      setTimeout(() => {
        if (pathRef.current === before) router.push("/");
      }, 250);
    } else router.push("/");
  }, [router]);

  const camDone = useCallback(
    (n: number, ret: CamReturn) => {
      setPaginas((p) => p + n);
      setCam(null);
      if (ret === "mensajes") {
        initChat();
        if (pathRef.current !== "/mensajes") go("mensajes");
        setTimeout(() => {
          add({ kind: "doc", pages: n });
          team("Recibidos y ordenados en tu expediente. La doctora los verá antes de tu cita. ¿Agendamos?", [
            { t: "Agendar valoración", act: "agendar" },
          ]);
        }, 250);
      } else if (ret === "horario") {
        go("horario");
        toast("Estudios agregados a tu solicitud");
      } else toast("Estudios recibidos · el equipo te confirma por WhatsApp");
    },
    [add, go, initChat, team, toast]
  );

  const storyCta = useCallback(
    (casoIdx: number) => {
      setStory(null);
      setCaso(casoIdx);
      go(doctor.casos[casoIdx]?.go ?? "horario");
    },
    [go, doctor]
  );

  const value = useMemo<Ctx>(
    () => ({
      doctor, stories,
      go, back, toast, openCam, openStory,
      caso, setCaso, volvio, big, toggleBig,
      dia, hora, setDia, setHora, para, setPara, form, setForm, paginas,
      citaNueva, setCitaNueva, cita, setCita,
      msgs, initChat, add, patch, me, team,
      perfil, setPerfil, avisos, toggleAviso, control, setControl,
    }),
    [doctor, stories, go, back, toast, openCam, openStory, caso, volvio, big, toggleBig, dia, hora, para, form, setForm,
      paginas, citaNueva, cita, msgs, initChat, add, patch, me, team, perfil, avisos, toggleAviso, control]
  );

  return (
    <AppCtx.Provider value={value}>
      <div className="app relative mx-auto min-h-full max-w-[440px] bg-background lg:max-w-none">{children}</div>
      {cam && <Camera onClose={() => setCam(null)} onDone={(n) => camDone(n, cam)} />}
      {story !== null && (
        <StoryViewer
          stories={stories}
          avatar={doctor.avatar}
          start={story}
          onClose={() => setStory(null)}
          onCta={storyCta}
          onAsk={() => {
            setStory(null);
            go("mensajes");
          }}
        />
      )}
      <Toaster />
    </AppCtx.Provider>
  );
}
