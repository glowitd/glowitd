import * as React from "react"

import { cn } from "../lib/utils"
import { Badge } from "../components/badge"

export type ReleaseKind = "major" | "minor" | "patch" | "prerelease"

const KIND_VARIANT: Record<ReleaseKind, React.ComponentProps<typeof Badge>["variant"]> = {
  major: "default",
  minor: "info",
  patch: "muted",
  prerelease: "warning",
}

export type ReleaseProps = React.ComponentProps<"section"> & {
  /** "2.1.0" — rendered as the heading and used for the anchor. */
  version: string
  /** Pass a `<time dateTime>` so the date stays machine-readable. */
  date?: React.ReactNode
  kind?: ReleaseKind
  /** One line summarising the release. */
  summary?: React.ReactNode
  /** Mark the newest entry. */
  latest?: boolean
}

/**
 * One version in a changelog. Renders with a sticky version column on wide
 * screens, so the reader always knows which release they are inside while
 * scrolling a long entry.
 *
 * ```mdx
 * <Release version="2.1.0" kind="minor" latest date={<time dateTime="2026-09-11">11 Sept 2026</time>}>
 *   <ReleaseSection type="added">
 *     - Marketing blocks
 *   </ReleaseSection>
 * </Release>
 * ```
 */
function Release({
  className,
  version,
  date,
  kind = "minor",
  summary,
  latest,
  children,
  ...props
}: ReleaseProps) {
  const id = `v${version.replace(/\./g, "-")}`

  return (
    <section
      data-slot="release"
      id={id}
      className={cn(
        "border-border grid gap-6 border-b py-10 first:pt-0 last:border-b-0 md:grid-cols-[10rem_1fr] md:gap-12",
        className
      )}
      {...props}
    >
      <div className="md:sticky md:top-24 md:self-start">
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`#${id}`}
            className="font-mono text-lg font-semibold no-underline tracking-tight"
          >
            {version}
          </a>
          {latest ? <Badge variant="success">Latest</Badge> : null}
        </div>
        {date ? <p className="text-muted-foreground m-0 mt-1 text-sm">{date}</p> : null}
        <Badge variant={KIND_VARIANT[kind]} className="mt-2 text-[10px]">
          {kind}
        </Badge>
      </div>

      <div className="min-w-0">
        {summary ? <p className="m-0 mb-6 text-base text-pretty">{summary}</p> : null}
        {children}
      </div>
    </section>
  )
}

export type ReleaseSectionType = "added" | "changed" | "fixed" | "removed" | "deprecated" | "security"

const SECTION_LABEL: Record<ReleaseSectionType, string> = {
  added: "Added",
  changed: "Changed",
  fixed: "Fixed",
  removed: "Removed",
  deprecated: "Deprecated",
  security: "Security",
}

const SECTION_VARIANT: Record<
  ReleaseSectionType,
  React.ComponentProps<typeof Badge>["variant"]
> = {
  added: "success",
  changed: "info",
  fixed: "muted",
  removed: "destructive",
  deprecated: "warning",
  security: "destructive",
}

export type ReleaseSectionProps = React.ComponentProps<"div"> & {
  type: ReleaseSectionType
  /** Overrides the standard label. */
  title?: React.ReactNode
}

/**
 * A group of changes within a release, using the Keep a Changelog vocabulary.
 * Sticking to those six words means a reader can skim for "Removed" and
 * "Security" without reading anything else — which is what they came for.
 */
function ReleaseSection({ className, type, title, children, ...props }: ReleaseSectionProps) {
  return (
    <div
      data-slot="release-section"
      className={cn("mb-6 last:mb-0", className)}
      {...props}
    >
      <Badge variant={SECTION_VARIANT[type]} className="mb-3 text-[10px]">
        {title ?? SECTION_LABEL[type]}
      </Badge>
      <div className="[&_ul]:my-0 [&_ul]:pl-4 [&>:first-child]:mt-0 [&>:last-child]:mb-0">
        {children}
      </div>
    </div>
  )
}

/** The wrapper around a list of `Release`s. */
function Changelog({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="changelog" className={cn("flex flex-col", className)} {...props} />
}

export { Changelog, Release, ReleaseSection }
