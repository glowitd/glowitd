import * as React from "react"

import { cn } from "../lib/utils"

/**
 * Decorative backgrounds for marketing sections. All are `aria-hidden`,
 * absolutely positioned and `pointer-events-none` — drop one inside a
 * `Section` (which is `relative isolate`) and it sits behind the content.
 *
 * ```tsx
 * <Section tone="inverted">
 *   <GridBackdrop fade />
 *   <GlowBackdrop position="top" />
 *   …content…
 * </Section>
 * ```
 */

export type GridBackdropProps = React.ComponentProps<"div"> & {
  /** Cell size in pixels. Default 64. */
  size?: number
  /** Fade the grid out towards the edges so it never meets a hard border. */
  fade?: boolean
}

/** The deck's faint technical grid. */
function GridBackdrop({ className, size = 64, fade = true, style, ...props }: GridBackdropProps) {
  return (
    <div
      aria-hidden
      data-slot="grid-backdrop"
      className={cn("backdrop-grid pointer-events-none absolute inset-0 -z-10 opacity-60", className)}
      style={
        {
          "--backdrop-grid-size": `${size}px`,
          ...(fade
            ? {
                maskImage: "radial-gradient(ellipse 80% 60% at 50% 40%, black 40%, transparent 100%)",
                WebkitMaskImage:
                  "radial-gradient(ellipse 80% 60% at 50% 40%, black 40%, transparent 100%)",
              }
            : null),
          ...style,
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export type GlowBackdropProps = React.ComponentProps<"div"> & {
  position?: "top" | "center" | "bottom"
  /** 0–100. Default 22 — enough to read as a glow, not enough to hurt contrast. */
  intensity?: number
}

const POSITION = {
  top: "at 50% 0%",
  center: "at 50% 50%",
  bottom: "at 50% 100%",
} as const

/** A soft lime bloom. Keep `intensity` low: text sits on top of this. */
function GlowBackdrop({
  className,
  position = "top",
  intensity = 22,
  style,
  ...props
}: GlowBackdropProps) {
  return (
    <div
      aria-hidden
      data-slot="glow-backdrop"
      className={cn("pointer-events-none absolute inset-0 -z-10", className)}
      style={{
        backgroundImage: `radial-gradient(ellipse 60% 50% ${POSITION[position]}, color-mix(in oklab, var(--glow-lime-300) ${intensity}%, transparent), transparent 70%)`,
        ...style,
      }}
      {...props}
    />
  )
}

/** A hairline that fades to nothing at both ends — for stacking dark bands. */
function HairlineBackdrop({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      aria-hidden
      data-slot="hairline-backdrop"
      className={cn(
        "pointer-events-none absolute inset-x-0 top-0 -z-10 h-px",
        "bg-[linear-gradient(to_right,transparent,var(--border),transparent)]",
        className
      )}
      {...props}
    />
  )
}

export { GridBackdrop, GlowBackdrop, HairlineBackdrop }
