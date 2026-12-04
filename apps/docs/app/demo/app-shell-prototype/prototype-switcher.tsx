"use client"

/**
 * PROTOTYPE — throwaway. Floating variant switcher: ← / → (buttons or arrow
 * keys) cycle `?variant=`. Never rendered in production builds.
 */

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { usePathname, useRouter } from "next/navigation"
import * as React from "react"

export type VariantMeta = { key: string; name: string; hint: string }

export function PrototypeSwitcher({ variants, current }: { variants: VariantMeta[]; current: string }) {
  const router = useRouter()
  const path = usePathname()
  const index = Math.max(0, variants.findIndex((v) => v.key === current))
  const v = variants[index]!

  const go = React.useCallback(
    (delta: number) => {
      const next = variants[(index + delta + variants.length) % variants.length]!
      router.replace(`${path}?variant=${next.key}`, { scroll: false })
    },
    [index, variants, router, path],
  )

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const t = e.target as HTMLElement | null
      if (t?.closest("input, textarea, select, [contenteditable], [role=dialog], [role=menu], [role=listbox]")) return
      go(e.key === "ArrowLeft" ? -1 : 1)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [go])

  if (process.env.NODE_ENV === "production") return null

  return (
    <div
      role="toolbar"
      aria-label="Prototype variant"
      className="bg-foreground text-background fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-full p-1 shadow-lg md:bottom-4"
    >
      <button
        type="button"
        onClick={() => go(-1)}
        aria-label="Previous variant"
        className="hover:bg-background/15 flex size-8 items-center justify-center rounded-full"
      >
        <ChevronLeftIcon className="size-4" />
      </button>
      <div className="min-w-56 px-2 text-center leading-tight" aria-live="polite">
        <div className="font-mono text-xs font-semibold">
          {v.key} · {v.name}
          <span className="opacity-60">
            {" "}
            ({index + 1}/{variants.length})
          </span>
        </div>
        <div className="text-[10px] opacity-70">{v.hint}</div>
      </div>
      <button
        type="button"
        onClick={() => go(1)}
        aria-label="Next variant"
        className="hover:bg-background/15 flex size-8 items-center justify-center rounded-full"
      >
        <ChevronRightIcon className="size-4" />
      </button>
    </div>
  )
}
