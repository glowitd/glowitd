import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "../lib/utils"
import { Eyebrow } from "../components/eyebrow"

/* -------------------------------------------------------------------------
   Container — the horizontal rail every marketing block sits on.
   ---------------------------------------------------------------------- */

/**
 * An always-dark panel, in BOTH themes — the brand's signature surface for CTA
 * bands, heroes and footers.
 *
 * The literal `dark` class is doing the work: it re-declares every semantic
 * token on this element and its descendants, so `bg-card`, `text-muted-foreground`
 * and everything else inside resolve against the dark palette. That is why it
 * cannot be a Tailwind utility — `dark` is a variant, not a class you can @apply.
 */
export const INVERTED_PANEL = "dark bg-background text-foreground"

const containerVariants = cva("mx-auto w-full px-6 sm:px-8", {
  variants: {
    width: {
      prose: "max-w-3xl",
      default: "max-w-6xl",
      wide: "max-w-7xl",
      full: "max-w-none",
    },
  },
  defaultVariants: { width: "default" },
})

function Container({
  className,
  width,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof containerVariants>) {
  return (
    <div data-slot="container" className={cn(containerVariants({ width }), className)} {...props} />
  )
}

/* -------------------------------------------------------------------------
   Section — vertical rhythm and background treatment.
   ---------------------------------------------------------------------- */

const sectionVariants = cva("relative isolate w-full", {
  variants: {
    tone: {
      /** The page background. */
      default: "bg-background text-foreground",
      /** A subtly raised band, for alternating stripes down a page. */
      muted: "bg-surface-raised text-foreground",
      /** Always dark with light text, in both themes. The brand signature. */
      inverted: INVERTED_PANEL,
      /** Inherit whatever is behind it. */
      transparent: "",
    },
    size: {
      sm: "py-12 sm:py-16",
      default: "py-16 sm:py-24",
      lg: "py-24 sm:py-32",
      none: "",
    },
    /** Draw a hairline along the top edge, for stacking bands. */
    divided: { true: "border-border border-t", false: "" },
  },
  defaultVariants: { tone: "default", size: "default", divided: false },
})

/**
 * One band of a marketing page. Owns its background, vertical rhythm and the
 * `Container` inside it, so page code is just a stack of `Section`s.
 *
 * ```tsx
 * <Section tone="muted">
 *   <SectionHeading eyebrow="Why Glow" title="One system, every app" />
 *   …
 * </Section>
 * ```
 *
 * Pass `bare` to opt out of the built-in container (full-bleed content).
 */
function Section({
  className,
  tone,
  size,
  divided,
  width,
  bare = false,
  children,
  ...props
}: React.ComponentProps<"section"> &
  VariantProps<typeof sectionVariants> &
  VariantProps<typeof containerVariants> & { bare?: boolean }) {
  return (
    <section
      data-slot="section"
      className={cn(sectionVariants({ tone, size, divided }), className)}
      {...props}
    >
      {bare ? children : <Container width={width}>{children}</Container>}
    </section>
  )
}

/* -------------------------------------------------------------------------
   SectionHeading — eyebrow + title + description, aligned consistently.
   ---------------------------------------------------------------------- */

/**
 * The standard heading for a marketing band. Use one per `Section`.
 *
 * `as` controls the heading level — set it so the page reads h1 → h2 → h3 in
 * order. The visual size is `size`, independent of the level.
 */
function SectionHeading({
  className,
  eyebrow,
  title,
  description,
  align = "start",
  size = "md",
  as: As = "h2",
  children,
  ...props
}: Omit<React.ComponentProps<"div">, "title"> & {
  eyebrow?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  align?: "start" | "center"
  size?: "sm" | "md" | "lg"
  as?: "h1" | "h2" | "h3"
}) {
  return (
    <div
      data-slot="section-heading"
      className={cn(
        "flex flex-col gap-4",
        align === "center" ? "mx-auto max-w-3xl items-center text-center" : "max-w-3xl items-start",
        className
      )}
      {...props}
    >
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <As
        className={cn(
          "font-semibold text-balance",
          size === "sm" && "text-display-xs sm:text-display-sm",
          size === "md" && "text-display-sm sm:text-display-md",
          size === "lg" && "text-display-md sm:text-display-lg"
        )}
      >
        {title}
      </As>
      {description ? (
        <p className="text-muted-foreground max-w-2xl text-base text-pretty sm:text-lg">
          {description}
        </p>
      ) : null}
      {children}
    </div>
  )
}

export { Container, Section, SectionHeading, containerVariants, sectionVariants }
