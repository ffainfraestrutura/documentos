"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      icons={{
        success: (
          <CircleCheckIcon className="size-4" />
        ),
        info: (
          <InfoIcon className="size-4" />
        ),
        warning: (
          <TriangleAlertIcon className="size-4" />
        ),
        error: (
          <OctagonXIcon className="size-4" />
        ),
        loading: (
          <Loader2Icon className="size-4 animate-spin" />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--background)",
          "--normal-text": "var(--foreground)",
          "--normal-border": "var(--border)",

          "--success-bg": "light-dark(var(--color-green-600), var(--color-green-400))",
          "--success-text": "var(--color-white)",
          "--success-border": "light-dark(var(--color-green-600), var(--color-green-400))",

          "--error-bg": "light-dark(var(--destructive), color-mix(in oklab, var(--destructive) 60%, var(--background)))",
          "--error-text": "var(--color-white)",
          "--error-border": "transparent",

          "--warning-bg": "light-dark(var(--color-amber-600), var(--color-amber-400))",
          "--warning-text": "var(--color-white)",
          "--warning-border": "light-dark(var(--color-amber-600), var(--color-amber-400))",

          "--info-bg": "light-dark(var(--color-sky-600), var(--color-sky-400))",
          "--info-text": "var(--color-white)",
          "--info-border": "light-dark(var(--color-sky-600), var(--color-sky-400))",

          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "cn-toast",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
