import * as React from "react"
import { ArrowRightIcon } from "lucide-react"

import { cn } from "../lib/utils"
import { Badge } from "../components/badge"
import { Avatar, AvatarFallback, AvatarImage } from "../components/avatar"
import { Section, SectionHeading } from "./section"
import { Stagger, StaggerItem } from "./motion"

/* -------------------------------------------------------------------------
   CaseStudyCard
   ---------------------------------------------------------------------- */

export type CaseStudyCardProps = Omit<React.ComponentProps<"article">, "title"> & {
  /** Where the card links. The whole card becomes the click target. */
  href?: string
  /** Customer logo, shown over the media. */
  logo?: React.ReactNode
  /** An image or illustration — you supply the element. */
  media?: React.ReactNode
  eyebrow?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  /** Headline results — two or three at most. */
  metrics?: { value: React.ReactNode; label: React.ReactNode }[]
  tags?: React.ReactNode[]
}

/** A customer story. Links the whole card when `href` is set. */
function CaseStudyCard({
  className,
  href,
  logo,
  media,
  eyebrow,
  title,
  description,
  metrics,
  tags,
  ...props
}: CaseStudyCardProps) {
  const Title = href ? (
    <a href={href} className="focus-visible:ring-ring rounded-sm focus-visible:ring-2 focus-visible:outline-none">
      {/* Stretch the link over the whole card without nesting interactive elements. */}
      <span className="absolute inset-0" aria-hidden />
      {title}
    </a>
  ) : (
    title
  )

  return (
    <article
      data-slot="case-study-card"
      className={cn(
        "group border-border bg-card relative flex h-full flex-col overflow-hidden rounded-xl border",
        href && "hover:border-primary/50 transition-colors",
        className
      )}
      {...props}
    >
      {media ? (
        <div className="bg-muted relative aspect-[16/9] overflow-hidden [&_img]:size-full [&_img]:object-cover">
          {media}
          {logo ? (
            <div className="absolute bottom-4 left-4 h-7 [&_img]:h-full [&_img]:w-auto [&_svg]:h-full [&_svg]:w-auto">
              {logo}
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-1 flex-col gap-3 p-6">
        {!media && logo ? <div className="mb-1 h-7">{logo}</div> : null}
        {eyebrow ? <p className="eyebrow text-muted-foreground">{eyebrow}</p> : null}
        <h3 className="text-lg font-semibold text-balance">{Title}</h3>
        {description ? (
          <p className="text-muted-foreground flex-1 text-sm text-pretty">{description}</p>
        ) : null}

        {metrics?.length ? (
          <dl className="border-border mt-2 grid grid-cols-2 gap-4 border-t pt-4">
            {metrics.map((metric, i) => (
              <div key={i}>
                <dt className="text-muted-foreground text-xs">{metric.label}</dt>
                <dd className="text-xl font-semibold tabular-nums">{metric.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}

        {tags?.length ? (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {tags.map((tag, i) => (
              <Badge key={i} variant="muted">
                {tag}
              </Badge>
            ))}
          </div>
        ) : null}

        {href ? (
          <p className="text-brand mt-2 inline-flex items-center gap-1.5 text-sm font-medium">
            Read the story
            <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
          </p>
        ) : null}
      </div>
    </article>
  )
}

/* -------------------------------------------------------------------------
   BlogCard
   ---------------------------------------------------------------------- */

export type BlogCardProps = Omit<React.ComponentProps<"article">, "title"> & {
  href?: string
  media?: React.ReactNode
  category?: React.ReactNode
  title: React.ReactNode
  excerpt?: React.ReactNode
  /** Pre-formatted. Wrap in `<time dateTime>` yourself if you want the semantics. */
  date?: React.ReactNode
  readingTime?: React.ReactNode
  author?: { name: string; avatarSrc?: string }
}

/** A post in a blog or changelog index. */
function BlogCard({
  className,
  href,
  media,
  category,
  title,
  excerpt,
  date,
  readingTime,
  author,
  ...props
}: BlogCardProps) {
  return (
    <article
      data-slot="blog-card"
      className={cn("group relative flex h-full flex-col gap-4", className)}
      {...props}
    >
      {media ? (
        <div className="bg-muted border-border aspect-[16/9] overflow-hidden rounded-xl border [&_img]:size-full [&_img]:object-cover">
          {media}
        </div>
      ) : null}

      <div className="flex flex-1 flex-col gap-2">
        {category ? <Badge variant="muted">{category}</Badge> : null}
        <h3 className="text-base font-semibold text-balance">
          {href ? (
            <a
              href={href}
              className="focus-visible:ring-ring rounded-sm focus-visible:ring-2 focus-visible:outline-none"
            >
              <span className="absolute inset-0" aria-hidden />
              {title}
            </a>
          ) : (
            title
          )}
        </h3>
        {excerpt ? (
          <p className="text-muted-foreground flex-1 text-sm text-pretty">{excerpt}</p>
        ) : null}

        <div className="text-muted-foreground mt-2 flex items-center gap-3 text-xs">
          {author ? (
            <span className="flex items-center gap-2">
              <Avatar className="size-6">
                {author.avatarSrc ? <AvatarImage src={author.avatarSrc} alt="" /> : null}
                <AvatarFallback className="text-[10px]">
                  {author.name
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((p) => p[0]?.toUpperCase() ?? "")
                    .join("")}
                </AvatarFallback>
              </Avatar>
              {author.name}
            </span>
          ) : null}
          {date ? <span>{date}</span> : null}
          {readingTime ? <span>· {readingTime}</span> : null}
        </div>
      </div>
    </article>
  )
}

/* -------------------------------------------------------------------------
   ContentGrid — the section wrapper for either card above
   ---------------------------------------------------------------------- */

export type ContentGridProps = Omit<React.ComponentProps<"section">, "title"> & {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  /** Usually "View all" — sits opposite the heading. */
  action?: React.ReactNode
  columns?: 2 | 3 | 4
  tone?: "default" | "muted" | "inverted"
  children: React.ReactNode
}

const COLUMNS = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
} as const

/**
 * A grid of `CaseStudyCard`s, `BlogCard`s or anything else card-shaped.
 *
 * ```tsx
 * <ContentGrid eyebrow="Customers" title="Proof, not promises" columns={3}
 *   action={<Button variant="ghost">View all</Button>}>
 *   {stories.map((s) => <CaseStudyCard key={s.title} {...s} />)}
 * </ContentGrid>
 * ```
 */
function ContentGrid({
  className,
  eyebrow,
  title,
  description,
  action,
  columns = 3,
  tone = "default",
  children,
  ...props
}: ContentGridProps) {
  return (
    <Section data-slot="content-grid" tone={tone} width="wide" className={className} {...props}>
      {title ? (
        <div className="mb-14 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading eyebrow={eyebrow} title={title} description={description} />
          {action ? <div className="shrink-0">{action}</div> : null}
        </div>
      ) : null}
      <Stagger className={cn("grid gap-8", COLUMNS[columns])}>
        {React.Children.map(children, (child, i) => (
          <StaggerItem key={i} className="h-full">
            {child}
          </StaggerItem>
        ))}
      </Stagger>
    </Section>
  )
}

export { BlogCard, CaseStudyCard, ContentGrid }
