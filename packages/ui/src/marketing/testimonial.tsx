import * as React from "react"
import { StarIcon } from "lucide-react"

import { cn } from "../lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "../components/avatar"
import { Section, SectionHeading } from "./section"
import { Reveal, Stagger, StaggerItem } from "./motion"

export type Quote = {
  /** The quote itself, without surrounding quotation marks. */
  quote: React.ReactNode
  author: string
  role?: string
  company?: string
  /** Image URL for the author's avatar; initials are derived from `author` if absent. */
  avatarSrc?: string
  /** A company logo element, shown above the quote in the featured layout. */
  logo?: React.ReactNode
  /** 1–5. Renders a star row. Omit for B2B quotes, which rarely want stars. */
  rating?: number
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("")
}

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5" aria-label={`${rating} out of 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <StarIcon
          key={i}
          aria-hidden
          className={cn("size-4", i < rating ? "fill-primary text-primary" : "text-border")}
        />
      ))}
    </div>
  )
}

function Attribution({ quote, className }: { quote: Quote; className?: string }) {
  return (
    <figcaption className={cn("flex items-center gap-3", className)}>
      <Avatar className="size-9">
        {quote.avatarSrc ? <AvatarImage src={quote.avatarSrc} alt="" /> : null}
        <AvatarFallback>{initials(quote.author)}</AvatarFallback>
      </Avatar>
      <div className="text-sm">
        <p className="font-medium">{quote.author}</p>
        {quote.role || quote.company ? (
          <p className="text-muted-foreground">
            {[quote.role, quote.company].filter(Boolean).join(", ")}
          </p>
        ) : null}
      </div>
    </figcaption>
  )
}

/** A single quote in a bordered card. The unit `TestimonialGrid` repeats. */
function TestimonialCard({
  className,
  quote,
  ...props
}: React.ComponentProps<"figure"> & { quote: Quote }) {
  return (
    <figure
      data-slot="testimonial-card"
      className={cn(
        "bg-card border-border flex h-full flex-col gap-5 rounded-xl border p-6",
        className
      )}
      {...props}
    >
      {quote.rating ? <Stars rating={quote.rating} /> : null}
      <blockquote className="flex-1 text-sm text-pretty">{quote.quote}</blockquote>
      <Attribution quote={quote} />
    </figure>
  )
}

export type TestimonialProps = Omit<React.ComponentProps<"section">, "title"> & {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  quotes: Quote[]
  /**
   * "featured" — one large quote, centred. Use your single best quote.
   * "grid"     — a wall of quotes. Needs at least three.
   */
  layout?: "featured" | "grid"
  columns?: 2 | 3
  tone?: "default" | "muted" | "inverted"
}

/**
 * Social proof.
 *
 * ```tsx
 * <Testimonial
 *   layout="featured"
 *   tone="inverted"
 *   quotes={[{ quote: "We shipped the rebrand in an afternoon.", author: "Sam Rivera", role: "Engineering", company: "Acme" }]}
 * />
 * ```
 */
function Testimonial({
  className,
  eyebrow,
  title,
  description,
  quotes,
  layout = "grid",
  columns = 3,
  tone = "default",
  ...props
}: TestimonialProps) {
  if (layout === "featured") {
    const quote = quotes[0]
    if (!quote) return null
    return (
      <Section data-slot="testimonial" tone={tone} className={className} {...props}>
        <Reveal>
          <figure className="mx-auto flex max-w-3xl flex-col items-center gap-8 text-center">
            {quote.logo ? <div className="text-muted-foreground h-8">{quote.logo}</div> : null}
            {quote.rating ? <Stars rating={quote.rating} /> : null}
            <blockquote className="text-display-xs sm:text-display-sm font-medium text-balance">
              {quote.quote}
            </blockquote>
            <Attribution quote={quote} />
          </figure>
        </Reveal>
      </Section>
    )
  }

  return (
    <Section data-slot="testimonial" tone={tone} className={className} {...props}>
      {title ? (
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          description={description}
          align="center"
          className="mb-14"
        />
      ) : null}
      <Stagger
        className={cn("grid gap-6", columns === 2 ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3")}
      >
        {quotes.map((quote, i) => (
          <StaggerItem key={i} className="h-full">
            <TestimonialCard quote={quote} />
          </StaggerItem>
        ))}
      </Stagger>
    </Section>
  )
}

export { Testimonial, TestimonialCard }
