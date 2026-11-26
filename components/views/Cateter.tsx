"use client";

import { useApp } from "../AppProvider";
import { BarButton, BottomBar, Eyebrow, Faq, Page, Quote, Section, SectionTitle, Steps, TopBar, TwoColumns, WaSquare } from "../shared";
import { Button } from "../ui/button";
import { Card, CardDescription } from "../ui/card";
import { HeroCard, HeroImage } from "./hero";

const PASOS = [
  "Mandas tus estudios o un audio con tu caso.",
  "La doctora valora qué catéter necesitas.",
  "Recibes tu precio total y eliges fecha y hospital.",
  "Ella coloca tu catéter y te da seguimiento.",
];

export default function Cateter() {
  const { doctor, go } = useApp();
  return (
    <Page>
      <TopBar title="Catéter para hemodiálisis" />
      <TwoColumns
        ratio="wide-right"
        stickyLeft
        left={
          <>
      <HeroImage foto={doctor.fotos.procedimiento} alt="La doctora durante un procedimiento" position="30% center" height="h-67.5" />
      <HeroCard>
        <Eyebrow>PROCEDIMIENTO</Eyebrow>
        <h1 className="mt-2 mb-3 text-3xl font-extrabold tracking-[-.5px]">Tu catéter, colocado por tu nefróloga</h1>
        <Quote>“Yo misma lo coloco y te sigo después. No pasas de mano en mano.”</Quote>
      </HeroCard>
          </>
        }
        right={
          <>

      <Section spaced className="grid grid-cols-2 gap-2">
        <Card>
          <b>Tunelizado</b>
          <CardDescription className="mt-1">Para hemodiálisis a largo plazo.</CardDescription>
        </Card>
        <Card>
          <b>Temporal</b>
          <CardDescription className="mt-1">Para iniciar hemodiálisis pronto.</CardDescription>
        </Card>
      </Section>

      <Section>
        <Card variant="tint" className="p-5">
          <div className="text-xs font-extrabold tracking-[1.2px] text-muted-foreground">UN SOLO PRECIO TOTAL</div>
          <div className="mt-2 text-xl leading-tight font-extrabold">Hospital incluido. Lo ves completo antes de decidir.</div>
          <div className="mt-2 text-md leading-[1.45] font-semibold text-muted-foreground">
            Manda tus estudios o un audio y el equipo te da tu precio total en minutos.
          </div>
          <Button className="mt-3.5 w-full" onClick={() => go("mensajes")}>
            Cotizar mi precio total
          </Button>
        </Card>
      </Section>

      <Section>
        <SectionTitle>Cómo funciona</SectionTitle>
        <Steps items={PASOS} />
      </Section>

      <Section>
        <Card variant="danger">
          <b className="text-base">¿Ya tienes catéter y tienes fiebre, sangrado o dejó de funcionar?</b>
          <div className="mt-1.5 leading-[1.45] font-semibold">No esperes una cita: acude a urgencias o avisa a tu unidad de hemodiálisis.</div>
        </Card>
      </Section>
      <Section>
        <Faq q="¿Me lo cubre mi seguro?" a="El equipo revisa tu póliza y te ayuda con la autorización." />
      </Section>

      <BottomBar>
        <BarButton title="Cotizar precio total" sub="te lo damos en minutos" onClick={() => go("mensajes")} />
        <WaSquare />
      </BottomBar>
          </>
        }
      />
    </Page>
  );
}
