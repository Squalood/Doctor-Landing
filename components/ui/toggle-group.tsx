"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { toggleVariants } from "@/components/ui/toggle"

type Variant = VariantProps<typeof toggleVariants>["variant"]

const groupVariants = cva("", {
  variants: {
    variant: {
      default: "flex gap-1",
      chip: "flex flex-wrap gap-2",
      segment: "flex rounded-xl bg-muted p-1",
      slot: "flex gap-2",
      time: "grid grid-cols-3 gap-2",
    },
  },
  defaultVariants: { variant: "default" },
})

const ToggleGroupContext = React.createContext<{ variant: Variant }>({ variant: "default" })

function ToggleGroup({
  className,
  variant = "default",
  children,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Root> & { variant?: Variant }) {
  return (
    <ToggleGroupPrimitive.Root
      data-slot="toggle-group"
      data-variant={variant}
      className={cn(groupVariants({ variant }), className)}
      {...props}
    >
      <ToggleGroupContext.Provider value={{ variant }}>{children}</ToggleGroupContext.Provider>
    </ToggleGroupPrimitive.Root>
  )
}

function ToggleGroupItem({ className, children, ...props }: React.ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  const { variant } = React.useContext(ToggleGroupContext)
  return (
    <ToggleGroupPrimitive.Item data-slot="toggle-group-item" className={cn(toggleVariants({ variant }), className)} {...props}>
      {children}
    </ToggleGroupPrimitive.Item>
  )
}

export { ToggleGroup, ToggleGroupItem }
