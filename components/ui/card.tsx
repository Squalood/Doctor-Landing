import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const cardVariants = cva("rounded-3xl text-card-foreground", {
  variants: {
    variant: {
      /** Tarjeta blanca estándar */
      default: "border bg-card shadow-card",
      /** Oferta destacada (borde morado) */
      featured: "border-[1.5px] border-primary bg-card shadow-[0_10px_30px_rgba(109,79,209,.14)]",
      /** Bloque informativo en tinte morado */
      tint: "border bg-secondary text-foreground",
      /** Bloque destacado con degradado morado → rosa */
      gradient: "bg-linear-135 from-secondary to-pink-tint text-foreground",
      /** Aviso de urgencia */
      danger: "bg-danger-bg text-danger-ink",
      /** Elemento pequeño dentro de listas o carruseles */
      tile: "rounded-2xl border bg-card shadow-soft",
    },
    padding: {
      default: "p-4.5",
      sm: "p-3",
      none: "",
    },
  },
  defaultVariants: { variant: "default", padding: "default" },
})

function Card({
  className,
  variant,
  padding,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof cardVariants>) {
  return <div data-slot="card" className={cn(cardVariants({ variant, padding }), className)} {...props} />
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-title" className={cn("text-base font-extrabold", className)} {...props} />
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="card-description" className={cn("text-sm font-semibold text-muted-foreground", className)} {...props} />
  )
}

export { Card, CardTitle, CardDescription, cardVariants }
