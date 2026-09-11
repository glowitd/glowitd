import * as React from "react"

import { cn } from "../lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "../components/avatar"
import { Badge } from "../components/badge"
import { Separator } from "../components/separator"

export type Author = {
  name: string
  role?: React.ReactNode
  avatarSrc?: string
  href?: string
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

export type PostMetaProps = React.ComponentProps<"div"> & {
  authors?: Author[]
  /** Pass a `<time dateTime="…">` so the machine-readable date survives. */
  date?: React.ReactNode
  readingTime?: React.ReactNode
  size?: "sm" | "base"
}

/** The byline: who wrote it, when, and how long it takes to read. */
function PostMeta({
  className,
  authors = [],
  date,
  readingTime,
  size = "base",
  ...props
}: PostMetaProps) {
  return (
    <div
      data-slot="post-meta"
      className={cn(
        "text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-2",
        size === "sm" ? "text-xs" : "text-sm",
        className
      )}
      {...props}
    >
      {authors.length > 0 ? (
        <div className="flex items-center gap-2">
          {authors.length > 1 ? (
            <div className="flex -space-x-2">
              {authors.map((author) => (
                <Avatar
                  key={author.name}
                  className={cn("ring-background ring-2", size === "sm" ? "size-5" : "size-7")}
                >
                  {author.avatarSrc ? <AvatarImage src={author.avatarSrc} alt="" /> : null}
                  <AvatarFallback className="text-[10px]">{initials(author.name)}</AvatarFallback>
                </Avatar>
              ))}
            </div>
          ) : (
            <Avatar className={size === "sm" ? "size-5" : "size-7"}>
              {authors[0].avatarSrc ? <AvatarImage src={authors[0].avatarSrc} alt="" /> : null}
              <AvatarFallback className="text-[10px]">{initials(authors[0].name)}</AvatarFallback>
            </Avatar>
          )}
          <span className="text-foreground font-medium">
            {authors.map((author) => author.name).join(", ")}
          </span>
        </div>
      ) : null}
      {date ? <span>{date}</span> : null}
      {readingTime ? <span>{readingTime}</span> : null}
    </div>
  )
}

export type PostHeaderProps = Omit<React.ComponentProps<"header">, "title"> & {
  title: React.ReactNode
  description?: React.ReactNode
  /** The section — "Engineering", "Product". */
  category?: React.ReactNode
  tags?: React.ReactNode[]
  authors?: Author[]
  date?: React.ReactNode
  readingTime?: React.ReactNode
  /** A hero image or illustration; you supply the element. */
  cover?: React.ReactNode
}

/**
 * The top of a blog post.
 *
 * ```tsx
 * <PostHeader
 *   category="Engineering"
 *   title="Why we split primary from brand"
 *   description="Lime on white is 1.4:1."
 *   authors={[{ name: "John Clarke", role: "Engineering" }]}
 *   date={<time dateTime="2026-09-11">11 September 2026</time>}
 *   readingTime="4 min read"
 * />
 * <Prose size="lg"><MDX /></Prose>
 * ```
 */
function PostHeader({
  className,
  title,
  description,
  category,
  tags,
  authors,
  date,
  readingTime,
  cover,
  ...props
}: PostHeaderProps) {
  return (
    <header data-slot="post-header" className={cn("flex flex-col gap-6", className)} {...props}>
      <div className="flex flex-col gap-4">
        {category ? <p className="eyebrow text-brand">{category}</p> : null}
        <h1 className="m-0 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          {title}
        </h1>
        {description ? (
          <p className="text-muted-foreground m-0 text-lg text-pretty">{description}</p>
        ) : null}
        <PostMeta authors={authors} date={date} readingTime={readingTime} />
        {tags?.length ? (
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag, i) => (
              <Badge key={i} variant="muted">
                {tag}
              </Badge>
            ))}
          </div>
        ) : null}
      </div>
      {cover ? (
        <div className="border-border bg-muted overflow-hidden rounded-xl border [&_img]:size-full [&_img]:object-cover">
          {cover}
        </div>
      ) : null}
      <Separator />
    </header>
  )
}

export type PostListItemProps = Omit<React.ComponentProps<"article">, "title"> & {
  href: string
  title: React.ReactNode
  description?: React.ReactNode
  category?: React.ReactNode
  authors?: Author[]
  date?: React.ReactNode
  readingTime?: React.ReactNode
}

/**
 * One row of a blog index. A list rather than a card grid — for a text-first
 * blog it scans faster and does not demand a cover image for every post.
 * Use the marketing `BlogCard` and `ContentGrid` when you do have imagery.
 */
function PostListItem({
  className,
  href,
  title,
  description,
  category,
  authors,
  date,
  readingTime,
  ...props
}: PostListItemProps) {
  return (
    <article
      data-slot="post-list-item"
      className={cn("group border-border relative border-b py-6 first:pt-0", className)}
      {...props}
    >
      <div className="flex flex-col gap-2">
        {category ? <p className="eyebrow text-brand m-0">{category}</p> : null}
        <h2 className="m-0 text-lg font-semibold text-balance">
          <a
            href={href}
            className="focus-visible:ring-ring rounded-sm no-underline focus-visible:ring-2 focus-visible:outline-none"
          >
            <span className="absolute inset-0" aria-hidden />
            {title}
          </a>
        </h2>
        {description ? (
          <p className="text-muted-foreground m-0 text-sm text-pretty">{description}</p>
        ) : null}
        <PostMeta size="sm" authors={authors} date={date} readingTime={readingTime} />
      </div>
    </article>
  )
}

export { PostHeader, PostListItem, PostMeta }
