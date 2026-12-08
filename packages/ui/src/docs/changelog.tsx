"use client"

// Client only for the context that sets each ReleaseSection's heading one level
// below its Release; nothing here is interactive. MDX children passed in from a
// Server Component still render on the server.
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

export type ReleaseHeadingLevel = 2 | 3 | 4 | 5

type HeadingTag = "h2" | "h3" | "h4" | "h5" | "h6"

/**
 * The heading level `ReleaseSection` titles use: one below the enclosing
 * `Release`. Unset outside a `Release`, where a section falls back to `h3`.
 */
const ReleaseLevelContext = React.createContext<ReleaseHeadingLevel | null>(null)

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
  /**
   * Heading level of the version. Each release is a heading so screen-reader
   * users can jump between them; its `ReleaseSection`s are one level below.
   * Use `2` when the releases sit directly under the page's `h1`.
   * @default 2
   */
  headingLevel?: ReleaseHeadingLevel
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
  headingLevel = 2,
  children,
  ...props
}: ReleaseProps) {
  const id = `v${version.replace(/\./g, "-")}`
  const Heading = `h${headingLevel}` as HeadingTag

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
          <Heading className="m-0 font-mono text-lg font-semibold tracking-tight">
            <a href={`#${id}`} className="no-underline">
              {version}
            </a>
          </Heading>
          {latest ? <Badge variant="success">Latest</Badge> : null}
        </div>
        {date ? <p className="text-muted-foreground m-0 mt-1 text-sm">{date}</p> : null}
        <Badge variant={KIND_VARIANT[kind]} className="mt-2 text-[10px]">
          {kind}
        </Badge>
      </div>

      <div className="min-w-0">
        {summary ? <p className="m-0 mb-6 text-base text-pretty">{summary}</p> : null}
        <ReleaseLevelContext.Provider value={headingLevel}>{children}</ReleaseLevelContext.Provider>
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
  /**
   * Heading level of the title. Defaults to one below the enclosing `Release`
   * (so `h3` under the default `h2`), or `h3` outside one.
   */
  headingLevel?: ReleaseHeadingLevel | 6
}

/**
 * A group of changes within a release, using the Keep a Changelog vocabulary.
 * Sticking to those six words means a reader can skim for "Removed" and
 * "Security" without reading anything else — which is what they came for.
 */
function ReleaseSection({
  className,
  type,
  title,
  headingLevel,
  children,
  ...props
}: ReleaseSectionProps) {
  const releaseLevel = React.useContext(ReleaseLevelContext)
  const level = headingLevel ?? (releaseLevel ? releaseLevel + 1 : 3)
  const Heading = `h${level}` as HeadingTag

  return (
    <div
      data-slot="release-section"
      className={cn("mb-6 last:mb-0", className)}
      {...props}
    >
      {/* `not-prose`: changelog entries usually sit inside `Prose`, whose
          heading styles would resize the badge. */}
      <Heading className="not-prose m-0 mb-3 text-[10px] leading-none font-normal">
        <Badge variant={SECTION_VARIANT[type]} className="text-[10px]">
          {title ?? SECTION_LABEL[type]}
        </Badge>
      </Heading>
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
