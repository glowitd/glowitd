import * as React from "react"

import { cn } from "../lib/utils"
import { Eyebrow } from "../components/eyebrow"
import { Section } from "./section"
import { Reveal } from "./motion"

/* -------------------------------------------------------------------------
   BrowserFrame — chrome around a screenshot
   ---------------------------------------------------------------------- */

export type BrowserFrameProps = React.ComponentProps<"div"> & {
  /** Shown in the address bar. Omit for a bare chrome with no URL. */
  url?: string
  /** Traffic-light dots. Default true. */
  dots?: boolean
}

/**
 * Puts a product screenshot in a browser window, which reads as "this is real
 * software" far faster than a bare image does.
 *
 * ```tsx
 * <BrowserFrame url="app.gfsdeliver.com/shipments">
 *   <Image src={shot} alt="The shipments list" />
 * </BrowserFrame>
 * ```
 *
 * Decorative chrome only — give the image inside a real `alt`.
 */
function BrowserFrame({ className, url, dots = true, children, ...props }: BrowserFrameProps) {
  return (
    <div
      data-slot="browser-frame"
      className={cn(
        "border-border bg-card overflow-hidden rounded-xl border shadow-2xl shadow-black/10",
        className
      )}
      {...props}
    >
      <div
        aria-hidden
        className="border-border bg-surface-raised flex h-10 items-center gap-3 border-b px-4"
      >
        {dots ? (
          <div className="flex gap-1.5">
            <span className="bg-border size-2.5 rounded-full" />
            <span className="bg-border size-2.5 rounded-full" />
            <span className="bg-border size-2.5 rounded-full" />
          </div>
        ) : null}
        {url ? (
          <div className="bg-background text-muted-foreground mx-auto max-w-sm flex-1 truncate rounded px-3 py-1 text-center font-mono text-[11px]">
            {url}
          </div>
        ) : null}
      </div>
      <div className="[&_img]:block [&_img]:size-full [&_video]:block [&_video]:size-full">
        {children}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------
   DeviceFrame — a phone bezel
   ---------------------------------------------------------------------- */

/** A phone bezel for mobile screenshots. Decorative; label the image itself. */
function DeviceFrame({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="device-frame"
      className={cn(
        "border-border bg-card mx-auto w-full max-w-[19rem] overflow-hidden rounded-[2.5rem] border-[10px] shadow-2xl shadow-black/10",
        className
      )}
      {...props}
    >
      <div className="relative [&_img]:block [&_img]:size-full">
        <span
          aria-hidden
          className="bg-border absolute top-2 left-1/2 h-1.5 w-16 -translate-x-1/2 rounded-full"
        />
        {children}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------
   SplitSection — copy one side, media the other
   ---------------------------------------------------------------------- */

export type SplitSectionProps = Omit<React.ComponentProps<"section">, "title"> & {
  eyebrow?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  /** A bullet list, feature rows, anything. Sits under the description. */
  children?: React.ReactNode
  actions?: React.ReactNode
  media?: React.ReactNode
  /** Which side the media sits on at `lg` and up. Default "end" (right). */
  mediaSide?: "start" | "end"
  tone?: "default" | "muted" | "inverted"
  /** Give the media more room — useful for wide screenshots. */
  emphasis?: "balanced" | "media"
}

/**
 * The alternating feature section: copy on one side, a screenshot on the other.
 * Stack several down a page, flipping `mediaSide` each time.
 *
 * ```tsx
 * <SplitSection
 *   eyebrow="Tokens"
 *   title="Change the palette in one file"
 *   description="Components carry no raw colours, so re-theming is a single edit."
 *   actions={<Button variant="outline">See the tokens</Button>}
 *   media={<BrowserFrame url="glow/tokens"><Image src={tokens} alt="The token file" /></BrowserFrame>}
 * />
 * ```
 */
function SplitSection({
  className,
  eyebrow,
  title,
  description,
  children,
  actions,
  media,
  mediaSide = "end",
  tone = "default",
  emphasis = "balanced",
  ...props
}: SplitSectionProps) {
  const copy = (
    <Reveal
      from={mediaSide === "end" ? "left" : "right"}
      className={cn("flex flex-col gap-5", mediaSide === "start" && "lg:order-2")}
    >
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <h2 className="text-display-xs sm:text-display-sm font-semibold text-balance">{title}</h2>
      {description ? (
        <p className="text-muted-foreground max-w-xl text-base text-pretty sm:text-lg">
          {description}
        </p>
      ) : null}
      {children}
      {actions ? <div className="flex flex-wrap gap-3 pt-1">{actions}</div> : null}
    </Reveal>
  )

  return (
    <Section data-slot="split-section" tone={tone} width="wide" className={className} {...props}>
      <div
        className={cn(
          "grid items-center gap-12 lg:gap-16",
          emphasis === "media"
            ? mediaSide === "end"
              ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]"
              : "lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]"
            : "lg:grid-cols-2"
        )}
      >
        {copy}
        {media ? (
          <Reveal
            from={mediaSide === "end" ? "right" : "left"}
            delay={0.1}
            className={cn("min-w-0", mediaSide === "start" && "lg:order-1")}
          >
            {media}
          </Reveal>
        ) : null}
      </div>
    </Section>
  )
}

export { BrowserFrame, DeviceFrame, SplitSection }
