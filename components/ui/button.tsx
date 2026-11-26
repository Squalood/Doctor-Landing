import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 text-center font-extrabold transition-all outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  {
    variants: {
      variant: {
        /** Acción principal (morado) */
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        /** Acción secundaria sobre fondo claro (tinte morado) */
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        /** Acción neutra con borde */
        outline: "border-[1.5px] border-border bg-card text-foreground hover:bg-muted",
        /** Contacto por WhatsApp */
        whatsapp: "bg-success-bg text-success hover:bg-success-bg/80",
        /** Urgencias */
        destructive: "bg-destructive text-white hover:bg-destructive/90",
        /** Ícono o acción sin fondo */
        ghost: "bg-transparent text-foreground hover:bg-muted",
        /** Texto con aspecto de enlace */
        link: "justify-start bg-transparent px-0 text-md text-primary hover:underline",
      },
      size: {
        default: "min-h-13 rounded-full px-4.5 text-base",
        sm: "min-h-11 rounded-xl px-3.5 text-md",
        /** Botones de la barra inferior: título + subtítulo */
        bar: "min-h-14 flex-1 flex-col gap-0 rounded-2xl px-4 text-base leading-tight [&_small]:text-xs [&_small]:font-bold",
        icon: "size-11 rounded-xl",
        square: "size-14 rounded-2xl",
        link: "min-h-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
