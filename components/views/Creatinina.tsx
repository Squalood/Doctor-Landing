"use client";

import { CheckIcon } from "lucide-react";
import { useApp } from "../AppProvider";
import { BarButton, BottomBar, Eyebrow, Faq, Page, Quote, Section, SectionTitle, Steps, TopBar, TwoColumns, WaSquare } from "../shared";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { HeroCard, HeroImage } from "./hero";

const PASOS = [
  "Te reviso: síntomas, historia, presión y peso.",
  "Calculo tu función renal con tus análisis y te la explico con palabras sencillas.",
  "Reviso todos tus medicamentos: cuáles pueden dañar tus riñones y cuáles conviene ajustar.",
  "Te entrego tu plan por escrito.",
];
const TE_LLEVAS = [
  "En qué etapa están tus riñones",
  "Metas de presión, azúcar y creatinina",
  "Qué estudios hacer y cuándo",
  "Guía de alimentación para tu etapa",
  "Dudas por WhatsApp la semana siguiente",
];
const FAQ = [
  ["¿Necesito que otro médico me envíe?", "No. Puedes agendar directo. Si tienes referencia, tráela."],
  ["¿Cuánto dura la consulta?", "Media hora, sin prisas."],
  ["¿Atiende en inglés?", "Sí, la consulta y las dudas por WhatsApp."],
];

export default function Creatinina() {
  const { doctor, go, openCam } = useApp();
  return (
    <Page>
      <TopBar title="Creatinina alta" />
      <TwoColumns
        ratio="wide-right"
        stickyLeft
        left={
          <>
      <HeroImage foto={doctor.fotos.portada} alt="La doctora revisando un expediente" position="70% 30%" height="h-70" />
      <HeroCard>
        <Eyebrow>TU CASO</Eyebrow>
        <h1 className="mt-2 mb-3 text-3xl font-extrabold tracking-[-.5px]">Me salió la creatinina alta. ¿Y ahora?</h1>
        <Quote>“Cuando se detecta a tiempo, en muchos casos se puede frenar el daño. Lo primero es saber en qué etapa estás.”</Quote>
      </HeroCard>
          </>
        }
        right={
          <>

      <Section spaced>
        <SectionTitle>Lo que hago en tu consulta</SectionTitle>
        <Steps items={PASOS} />
      </Section>

      <Section>
        <Card variant="tint">
          <b className="text-lg">Lo que te llevas</b>
          <div className="mt-2.5 flex flex-col gap-2 text-base font-semibold text-muted-foreground">
            {TE_LLEVAS.map((t) => (
              <span key={t} className="flex items-center gap-2">
                <CheckIcon className="size-4 shrink-0 text-primary" strokeWidth={2.6} />
                {t}
              </span>
            ))}
          </div>
        </Card>
      </Section>

      <Section>
        <Card>
          <div className="flex items-baseline justify-between">
            <b className="text-4xl">{doctor.precioTxt}</b>
            <span className="font-bold text-muted-foreground">30 min · Consultorio 631</span>
          </div>
          <Button variant="outline" className="mt-3 w-full border-dashed" onClick={() => openCam("horario")}>
            Sube tus análisis y llegan listos a tu cita
          </Button>
          <div className="mt-2.5 text-sm font-semibold text-muted-foreground">Si necesitas más estudios, la Red Lymbika te compara precios de laboratorio.</div>
        </Card>
      </Section>

      <Section>
        <SectionTitle>Lo que más preguntan</SectionTitle>
        <div className="flex flex-col gap-2">
          {FAQ.map(([q, a]) => (
            <Faq key={q} q={q} a={a} />
          ))}
        </div>
      </Section>

      <BottomBar>
        <BarButton title="Agendar valoración" sub={doctor.precioTxt} onClick={() => go("horario")} />
        <WaSquare />
      </BottomBar>
          </>
        }
      />
    </Page>
  );
}
