"use client"

import { Toaster as Sonner, type ToasterProps } from "sonner"

/** Avisos breves (reemplaza el toast del prototipo): píldora oscura centrada sobre la barra inferior. */
const Toaster = (props: ToasterProps) => {
  return (
    <Sonner
      position="bottom-center"
      offset={{ bottom: "calc(100px + env(safe-area-inset-bottom, 0px))" }}
      mobileOffset={{ bottom: "calc(100px + env(safe-area-inset-bottom, 0px))" }}
      duration={2600}
      visibleToasts={1}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "mx-auto flex w-max max-w-[360px] items-center justify-center rounded-xl bg-foreground px-4 py-3 text-center text-sm font-bold text-background shadow-float",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
