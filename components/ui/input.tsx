import * as React from "react"

import { cn } from "@/lib/utils"

const fieldBase =
  "w-full min-w-0 rounded-xl border-[1.5px] border-border bg-card px-3.5 py-3 text-base font-semibold transition-colors outline-none placeholder:font-medium placeholder:text-muted-foreground focus-visible:border-primary aria-invalid:border-destructive disabled:cursor-not-allowed disabled:opacity-50"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return <input type={type} data-slot="input" className={cn(fieldBase, "min-h-12.5", className)} {...props} />
}

export { Input, fieldBase }
