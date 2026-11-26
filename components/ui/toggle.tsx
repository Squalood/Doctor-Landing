"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Toggle as TogglePrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

const toggleVariants = cva(
  "inline-flex items-center justify-center gap-2 font-extrabold transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "rounded-xl px-3 text-md hover:bg-muted data-[state=on]:bg-secondary",
        /** Píldora seleccionable (casos, filtros) */
        chip: "min-h-11.5 rounded-full border-[1.5px] border-border bg-card px-4 text-md text-foreground data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground",
        /** Control segmentado (dos o tres opciones) */
        segment:
          "min-h-11 flex-1 basis-0 rounded-lg text-md text-muted-foreground data-[state=on]:bg-card data-[state=on]:text-foreground data-[state=on]:shadow-[0_1px_3px_var(--shadow)]",
        /** Casilla de fecha: día arriba, número abajo */
        slot: "min-h-15.5 flex-1 basis-0 flex-col gap-0 rounded-2xl bg-secondary text-foreground data-[state=on]:bg-primary data-[state=on]:text-primary-foreground [&_b]:text-xs [&_b]:font-bold [&_b]:text-pink data-[state=on]:[&_b]:text-primary-foreground/85 [&_small]:text-[11px] [&_small]:font-bold [&_small]:opacity-80 [&_span]:text-lg [&_span]:font-extrabold",
        /** Horario disponible */
        time: "min-h-11.5 rounded-xl border-[1.5px] border-border bg-card text-md text-foreground data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground disabled:line-through disabled:opacity-45",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Toggle({
  className,
  variant,
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root> & VariantProps<typeof toggleVariants>) {
  return <TogglePrimitive.Root data-slot="toggle" className={cn(toggleVariants({ variant, className }))} {...props} />
}

export { Toggle, toggleVariants }
